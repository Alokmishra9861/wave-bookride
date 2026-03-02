// src/controllers/customer/walletController.js
import Wallet from "../../models/Wallet.js";

export async function getWallet(req, res) {
  const wallet = await Wallet.findOne({ user: req.user.id });
  if (!wallet) {
    return res.json({ balance: 0, transactions: [] });
  }
  res.json(wallet);
}

export async function topUpWallet(req, res) {
  const { amount } = req.body;
  let wallet = await Wallet.findOne({ user: req.user.id });
  if (!wallet) {
    wallet = new Wallet({ user: req.user.id, balance: 0, transactions: [] });
  }
  wallet.balance += amount;
  wallet.transactions.push({ type: "topup", amount });
  await wallet.save();
  res.json(wallet);
}

// GET /api/user/wallet
export async function getWallet(req, res) {
  try {
    const transactions = await WalletTransaction.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    const balance = transactions.reduce((acc, tx) => {
      return tx.type === "credit" ? acc + tx.amount : acc - tx.amount;
    }, 0);

    sendSuccess(res, { balance, transactions });
  } catch (err) {
    sendError(res, 500, err.message);
  }
}
