// ===============================
// PYO Backend - utils/calculateReport.js
// Donation Report Calculations
// ===============================

const Donation = require("../models/Donation.model");
const Cabinet = require("../models/Cabinet.model");

// ===============================
// 1) Total Summary (Public Safe)
// ===============================
const getTotalSummary = async () => {
  try {
    // Total Donations (all verified)
    const totalResult = await Donation.aggregate([
      { $match: { status: "VERIFIED" } },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$amount" },
          totalDonations: { $sum: 1 },
        },
      },
    ]);

    // Cabinet Donations Total
    const cabinetResult = await Donation.aggregate([
      {
        $match: {
          status: "VERIFIED",
          donorType: "CABINET",
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$amount" },
          totalDonations: { $sum: 1 },
        },
      },
    ]);

    // External Donations Total
    const externalResult = await Donation.aggregate([
      {
        $match: {
          status: "VERIFIED",
          donorType: "EXTERNAL",
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$amount" },
          totalDonations: { $sum: 1 },
        },
      },
    ]);

    return {
      totalAmount: totalResult[0]?.totalAmount || 0,
      totalDonations: totalResult[0]?.totalDonations || 0,
      cabinetTotal: cabinetResult[0]?.totalAmount || 0,
      externalTotal: externalResult[0]?.totalAmount || 0,
    };
  } catch (error) {
    throw new Error("Summary calculation failed: " + error.message);
  }
};

// ===============================
// 2) Monthly Report (Admin Only)
// ===============================
const getMonthlyReport = async (month, year) => {
  try {
    // All Cabinet Members (Active)
    const cabinets = await Cabinet.find({ isActive: true });

    // Total Monthly Target
    const totalTarget = cabinets.reduce(
      (sum, c) => sum + c.monthlyContributionAmount,
      0
    );

    // All Donations for this month/year
    const donations = await Donation.find({
      month: parseInt(month),
      year: parseInt(year),
      status: "VERIFIED",
      donorType: "CABINET",
    }).populate("cabinetId", "fullName position village monthlyContributionAmount");

    // Total Collected (Cabinet)
    const totalCollected = donations.reduce((sum, d) => sum + d.amount, 0);

    // Percentage
    const percentage =
      totalTarget > 0
        ? Math.round((totalCollected / totalTarget) * 100)
        : 0;

    // ===============================
    // Paid / Unpaid Status Per Member
    // ===============================
    const memberStatus = cabinets.map((cabinet) => {
      // Find donations for this cabinet member
      const memberDonations = donations.filter(
        (d) =>
          d.cabinetId &&
          d.cabinetId._id.toString() === cabinet._id.toString()
      );

      // Total paid by this member
      const paidAmount = memberDonations.reduce(
        (sum, d) => sum + d.amount,
        0
      );

      // Required amount
      const requiredAmount = cabinet.monthlyContributionAmount;

      // Status
      let status = "UNPAID";
      if (paidAmount >= requiredAmount) {
        status = "PAID";
      } else if (paidAmount > 0 && paidAmount < requiredAmount) {
        status = "PARTIAL";
      }

      return {
        cabinetId: cabinet._id,
        name: cabinet.fullName,
        position: cabinet.position,
        village: cabinet.village,
        requiredAmount,
        paidAmount,
        remainingAmount: Math.max(0, requiredAmount - paidAmount),
        status,
      };
    });

    // Separate Paid & Unpaid
    const paidMembers = memberStatus.filter((m) => m.status === "PAID");
    const unpaidMembers = memberStatus.filter(
      (m) => m.status === "UNPAID" || m.status === "PARTIAL"
    );

    return {
      month: parseInt(month),
      year: parseInt(year),
      totalTarget,
      totalCollected,
      percentage,
      totalMembers: cabinets.length,
      paidCount: paidMembers.length,
      unpaidCount: unpaidMembers.length,
      memberStatus, // Full details (Admin only)
      paidMembers,
      unpaidMembers,
    };
  } catch (error) {
    throw new Error("Monthly report failed: " + error.message);
  }
};

// ===============================
// 3) Public Monthly Summary
// (No names - only totals)
// ===============================
const getPublicMonthlySummary = async (month, year) => {
  try {
    // All Active Cabinet Members
    const cabinets = await Cabinet.find({ isActive: true });

    // Total Target
    const totalTarget = cabinets.reduce(
      (sum, c) => sum + c.monthlyContributionAmount,
      0
    );

    // Total Collected
    const donationResult = await Donation.aggregate([
      {
        $match: {
          month: parseInt(month),
          year: parseInt(year),
          status: "VERIFIED",
        },
      },
      {
        $group: {
          _id: null,
          totalCollected: { $sum: "$amount" },
        },
      },
    ]);

    const totalCollected = donationResult[0]?.totalCollected || 0;

    // Percentage
    const percentage =
      totalTarget > 0
        ? Math.round((totalCollected / totalTarget) * 100)
        : 0;

    // Public safe response (no names)
    return {
      month: parseInt(month),
      year: parseInt(year),
      totalTarget,
      totalCollected,
      remaining: Math.max(0, totalTarget - totalCollected),
      percentage,
    };
  } catch (error) {
    throw new Error("Public summary failed: " + error.message);
  }
};

// ===============================
// 4) Payment Method Summary
// ===============================
const getPaymentMethodSummary = async () => {
  try {
    const result = await Donation.aggregate([
      { $match: { status: "VERIFIED" } },
      {
        $group: {
          _id: "$paymentMethod",
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]);

    return result.map((item) => ({
      method: item._id,
      totalAmount: item.totalAmount,
      count: item.count,
    }));
  } catch (error) {
    throw new Error("Payment method summary failed: " + error.message);
  }
};

// ===============================
// 5) Yearly Graph Data
// (Monthly totals for graph)
// ===============================
const getYearlyGraphData = async (year) => {
  try {
    const result = await Donation.aggregate([
      {
        $match: {
          year: parseInt(year),
          status: "VERIFIED",
        },
      },
      {
        $group: {
          _id: "$month",
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // All 12 months (fill 0 for missing months)
    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    const graphData = monthNames.map((name, index) => {
      const monthData = result.find((r) => r._id === index + 1);
      return {
        month: name,
        monthNumber: index + 1,
        totalAmount: monthData?.totalAmount || 0,
        count: monthData?.count || 0,
      };
    });

    return graphData;
  } catch (error) {
    throw new Error("Yearly graph data failed: " + error.message);
  }
};

// ===============================
// 6) Cabinet Member Own Report
// (For Cabinet Dashboard)
// ===============================
const getCabinetOwnReport = async (cabinetId, year) => {
  try {
    // Cabinet Info
    const cabinet = await Cabinet.findById(cabinetId);
    if (!cabinet) {
      throw new Error("Cabinet member not found");
    }

    // All donations for this year
    const donations = await Donation.find({
      cabinetId: cabinetId,
      year: parseInt(year),
      status: "VERIFIED",
    }).sort({ month: 1 });

    // Monthly status for all 12 months
    const monthNames = [
      "January", "February", "March", "April",
      "May", "June", "July", "August",
      "September", "October", "November", "December",
    ];

    const monthlyStatus = monthNames.map((name, index) => {
      const monthDonations = donations.filter(
        (d) => d.month === index + 1
      );
      const paidAmount = monthDonations.reduce(
        (sum, d) => sum + d.amount,
        0
      );
      const requiredAmount = cabinet.monthlyContributionAmount;

      let status = "UNPAID";
      if (paidAmount >= requiredAmount) {
        status = "PAID";
      } else if (paidAmount > 0) {
        status = "PARTIAL";
      }

      return {
        month: name,
        monthNumber: index + 1,
        requiredAmount,
        paidAmount,
        remainingAmount: Math.max(0, requiredAmount - paidAmount),
        status,
        donations: monthDonations,
      };
    });

    // Year Summary
    const totalRequired = cabinet.monthlyContributionAmount * 12;
    const totalPaid = donations.reduce((sum, d) => sum + d.amount, 0);

    return {
      cabinet: {
        id: cabinet._id,
        name: cabinet.fullName,
        position: cabinet.position,
        monthlyContributionAmount: cabinet.monthlyContributionAmount,
      },
      year: parseInt(year),
      totalRequired,
      totalPaid,
      totalRemaining: Math.max(0, totalRequired - totalPaid),
      paidMonths: monthlyStatus.filter((m) => m.status === "PAID").length,
      unpaidMonths: monthlyStatus.filter((m) => m.status === "UNPAID").length,
      partialMonths: monthlyStatus.filter((m) => m.status === "PARTIAL").length,
      monthlyStatus,
    };
  } catch (error) {
    throw new Error("Cabinet report failed: " + error.message);
  }
};

module.exports = {
  getTotalSummary,
  getMonthlyReport,
  getPublicMonthlySummary,
  getPaymentMethodSummary,
  getYearlyGraphData,
  getCabinetOwnReport,
};