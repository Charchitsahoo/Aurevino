import { FREE_SHIPPING_ABOVE, SHIPPING_FLAT } from "@/lib/products";

export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@your-domain.example";

export type LegalDoc = { title: string; updated: string; sections: { h: string; p: string[] }[] };

const UPDATED = "17 December 2026";

/**
 * Starter policies. These are a sensible template, not legal advice: have them
 * reviewed, and fill in your registered business details before taking real payments.
 */
export const LEGAL: Record<string, LegalDoc> = {
  shipping: {
    title: "Shipping policy",
    updated: UPDATED,
    sections: [
      {
        h: "Where we deliver",
        p: ["We deliver to serviceable pincodes across India through our courier partners."],
      },
      {
        h: "Charges",
        p: [`Orders of ₹${FREE_SHIPPING_ABOVE} or more ship free. Smaller orders have a flat shipping charge of ₹${SHIPPING_FLAT}. The exact amount is shown at checkout before you pay.`],
      },
      {
        h: "Dispatch and delivery times",
        p: [
          "Coffee is roasted in small batches. Most orders are dispatched within 2 to 4 working days of payment, and usually arrive within 3 to 7 working days after dispatch depending on your location.",
          "You can follow your order's status from the My orders page.",
        ],
      },
    ],
  },
  returns: {
    title: "Returns and refunds",
    updated: UPDATED,
    sections: [
      {
        h: "Damaged or wrong item",
        p: [`If your order arrives damaged or isn't what you ordered, write to ${SUPPORT_EMAIL} within 48 hours of delivery with your order reference and a photo. We will replace it or refund you.`],
      },
      {
        h: "Opened coffee",
        p: ["Because coffee is a perishable food product, we can't accept returns of opened or used packs unless they are faulty."],
      },
      {
        h: "Refunds",
        p: ["Approved refunds go back to your original payment method. Your bank may take 5 to 7 working days to show it."],
      },
      {
        h: "Cancelling an order",
        p: ["You can cancel before the order is shipped by writing to us. Orders already shipped can't be cancelled."],
      },
    ],
  },
  privacy: {
    title: "Privacy policy",
    updated: UPDATED,
    sections: [
      {
        h: "What we collect",
        p: [
          "Your name and email address (from sign-up or Google sign-in), your delivery addresses and phone number, and your order history.",
          "We never see or store your card or UPI details. Payments are handled by Razorpay.",
        ],
      },
      {
        h: "How we use it",
        p: ["To create your account, process and deliver your orders, and answer your support requests. We do not sell your data."],
      },
      {
        h: "Who we share it with",
        p: ["Razorpay (payments) and courier partners (your name, phone and address, only to deliver your order). Our hosting and database providers store data on our behalf."],
      },
      {
        h: "Cookies",
        p: ["We use only the cookies needed to keep you signed in and secure. We do not use advertising or tracking cookies."],
      },
      {
        h: "Your choices",
        p: [`You can edit or delete saved addresses from your account. To access or delete your data, write to ${SUPPORT_EMAIL}.`],
      },
    ],
  },
  terms: {
    title: "Terms of service",
    updated: UPDATED,
    sections: [
      {
        h: "Using the site",
        p: ["By placing an order you confirm the details you give are accurate and that you are legally able to enter a contract."],
      },
      {
        h: "Prices and availability",
        p: ["Prices are in Indian rupees and include applicable taxes. Stock is limited. If an item sells out while you are paying, we will contact you and refund any amount charged."],
      },
      {
        h: "Orders",
        p: ["An order is confirmed once payment succeeds. We may cancel an order for a pricing error or an unserviceable address and will refund you in full."],
      },
      {
        h: "Contact",
        p: [`Questions about these terms: ${SUPPORT_EMAIL}.`],
      },
    ],
  },
};
