import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getWalletInfo,
  addFundsToWallet,
  getPaymentHistory,
} from "../../services/userService";
import { Plus, History, CreditCard } from "lucide-react";

const Wallet = () => {
  const { user } = useAuth();
  const [walletData, setWalletData] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchWalletData();
    fetchPaymentHistory();
  }, []);

  const fetchWalletData = async () => {
    try {
      const data = await getWalletInfo();
      setWalletData(data.data);
    } catch (err) {
      setError("Failed to load wallet data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentHistory = async () => {
    try {
      const data = await getPaymentHistory();
      setPaymentHistory(data.data || []);
    } catch (err) {
      console.error("Failed to load payment history", err);
    }
  };

  const handleAddFunds = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    try {
      setSaving(true);
      await addFundsToWallet(parseFloat(amount));
      alert("Funds added successfully!");
      setShowAddFunds(false);
      setAmount("");
      fetchWalletData();
      fetchPaymentHistory();
    } catch (err) {
      alert("Failed to add funds: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            💳 My Wallet
          </h1>
          <p className="text-gray-600">Manage your Wave wallet balance</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800">
            {error}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Balance Card */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg shadow-lg p-8 text-white">
              <p className="text-blue-100 mb-2">Current Balance</p>
              <h2 className="text-5xl font-bold mb-6">
                ${loading ? "..." : walletData?.balance?.toFixed(2) || "0.00"}
              </h2>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowAddFunds(!showAddFunds)}
                  className="flex-1 py-3 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition font-semibold"
                >
                  <Plus className="inline mr-2" size={20} />
                  {showAddFunds ? "Cancel" : "Add Money"}
                </button>
              </div>
            </div>

            {/* Add Funds Form */}
            {showAddFunds && (
              <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-blue-200">
                <h3 className="text-xl font-bold text-gray-900 mb-6">
                  Add Funds to Wallet
                </h3>

                <form onSubmit={handleAddFunds} className="space-y-4">
                  {/* Amount */}
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Amount ($)
                    </label>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="Enter amount"
                      min="1"
                      step="0.01"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Quick Amounts */}
                  <div>
                    <p className="text-sm font-medium text-gray-900 mb-2">
                      Quick amounts:
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {[100, 250, 500, 1000].map((quickAmount) => (
                        <button
                          key={quickAmount}
                          type="button"
                          onClick={() => setAmount(quickAmount.toString())}
                          className="py-2 px-3 border border-gray-300 rounded-lg hover:bg-blue-50 transition font-medium"
                        >
                          ${quickAmount}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Payment Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="card">
                        <CreditCard className="inline mr-2" size={16} />
                        Debit/Credit Card
                      </option>
                      <option value="upi">📱 UPI</option>
                      <option value="netbanking">🏦 Net Banking</option>
                    </select>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={saving || !amount}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
                  >
                    {saving ? "Processing..." : "Add Funds"}
                  </button>
                </form>
              </div>
            )}

            {/* Transaction History */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                <History className="inline mr-2" size={24} />
                Transaction History
              </h3>

              {loading ? (
                <p className="text-center text-gray-600 py-8">Loading...</p>
              ) : (
                <div className="space-y-3">
                  {paymentHistory && paymentHistory.length > 0 ? (
                    paymentHistory.map((transaction, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition"
                      >
                        <div>
                          <p className="font-semibold text-gray-900">
                            {transaction.type === "credit" ? "📥" : "📤"}{" "}
                            {transaction.description}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(transaction.date).toLocaleDateString()}
                          </p>
                        </div>
                        <p
                          className={`font-bold text-lg ${
                            transaction.type === "credit"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {transaction.type === "credit" ? "+" : "-"}$
                          {transaction.amount?.toFixed(2) || "0.00"}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-gray-600 py-8">
                      No transactions yet
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Benefits */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                💰 Benefits
              </h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <span>✓</span>
                  <span className="text-gray-700">Cashback on every ride</span>
                </li>
                <li className="flex items-start gap-2">
                  <span>✓</span>
                  <span className="text-gray-700">
                    Exclusive discounts & offers
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span>✓</span>
                  <span className="text-gray-700">
                    Faster payment processing
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span>✓</span>
                  <span className="text-gray-700">No transaction fees</span>
                </li>
              </ul>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Quick Stats
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Available Balance</p>
                  <p className="text-xl font-bold text-gray-900">
                    ${(walletData?.balance || 0).toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Transactions</p>
                  <p className="text-xl font-bold text-blue-600">
                    {paymentHistory?.length || 0}
                  </p>
                </div>
              </div>
            </div>

            {/* Safety Info */}
            <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
              <p className="text-sm text-blue-900">
                🔒 Your wallet is fully secured with 256-bit encryption
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Wallet;
