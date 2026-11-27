// ============================================================
// OrderCard.jsx
// Displays one order document in a structured, readable layout
// Click the card header to expand/collapse full details
// ============================================================

import { useState } from "react";

// ---- Status badge color map ----
const STATUS_COLORS = {
  pending:    "bg-yellow-900/50 text-yellow-300 border-yellow-700",
  confirmed:  "bg-blue-900/50   text-blue-300   border-blue-700",
  processing: "bg-purple-900/50 text-purple-300 border-purple-700",
  shipped:    "bg-indigo-900/50 text-indigo-300 border-indigo-700",
  delivered:  "bg-green-900/50  text-green-300  border-green-700",
  cancelled:  "bg-red-900/50    text-red-300    border-red-700",
};

// ---- Small label+value row ----
function InfoRow({ label, value, mono }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="flex gap-2 text-sm">
      <span className="text-gray-500 shrink-0 w-32">{label}</span>
      <span className={`text-gray-200 ${mono ? "font-mono text-xs" : ""}`}>
        {String(value)}
      </span>
    </div>
  );
}

// ---- Section header ----
function Section({ title, children }) {
  return (
    <div className="mt-4">
      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 border-b
                      border-gray-800 pb-1">
        {title}
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

// ---- Format date ----
function fmtDate(val) {
  if (!val) return "—";
  try {
    return new Date(val).toLocaleString("en-BD", {
      dateStyle: "medium", timeStyle: "short",
    });
  } catch {
    return String(val);
  }
}

// ---- Format currency ----
function fmtPrice(val, currency = "৳") {
  if (val == null) return "—";
  return `${currency} ${Number(val).toLocaleString()}`;
}

// ---- Product preview thumbnail for collapsed row ----
function ProductThumbnail({ items = [] }) {
  const [imgIdx, setImgIdx] = useState(0);
  const images = items
    .map((item) => ({
      src: item?.image,
      alt: item?.productName || "Product",
    }))
    .filter((img) => Boolean(img.src));

  const current = images[imgIdx];
  if (!current) return null;

  const remainingCount = images.length - 1 - imgIdx;

  return (
    <div className="relative shrink-0">
      <img
        src={current.src}
        alt={current.alt}
        className="w-12 h-12 object-cover rounded-lg border border-gray-700 bg-gray-800"
        onError={() => setImgIdx((i) => i + 1)}
      />
      {remainingCount > 0 && (
        <span
          className="absolute -bottom-1 -right-1 bg-gray-800 text-gray-200 text-[10px]
                     font-medium px-1.5 py-0.5 rounded-full border border-gray-600 leading-none"
        >
          +{remainingCount}
        </span>
      )}
    </div>
  );
}

// ============================================================
export default function OrderCard({ order }) {
  const [expanded, setExpanded] = useState(false);
  const [showMore, setShowMore] = useState(false);

  // Destructure known fields
  const {
    orderId, status, paymentMethod, currency,
    customer, items = [],
    subtotal, deliveryFee, total, finalTotal,
    tracking, createdAt, updatedAt,
    uiVersion, uiUpdatedAt,
  } = order;

  const statusClass = STATUS_COLORS[status] || "bg-gray-800 text-gray-300 border-gray-700";
  const curr = currency || "৳";

  const toggleExpanded = () => {
    if (expanded) setShowMore(false);
    setExpanded((p) => !p);
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden
                    hover:border-gray-700 transition-colors">

      {/* ---- Collapsed header (always visible) ---- */}
      <button
        type="button"
        onClick={toggleExpanded}
        className="w-full text-left px-4 py-3 flex items-center justify-between gap-3"
      >
        {/* Left: product thumbnail + order id & customer */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <ProductThumbnail items={items} />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs text-blue-400 font-semibold">{orderId || "—"}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full border ${statusClass}`}>
                {status || "unknown"}
              </span>
            </div>
            <div className="mt-0.5 text-sm text-white truncate">
              {customer?.fullName || "—"}
              {customer?.phoneNumber && (
                <span className="text-gray-400 ml-2 text-xs">{customer.phoneNumber}</span>
              )}
            </div>
            <div className="text-xs text-gray-500 mt-0.5">{fmtDate(createdAt)}</div>
          </div>
        </div>

        {/* Right: total + chevron */}
        <div className="text-right shrink-0">
          <div className="text-white font-semibold">{fmtPrice(finalTotal || total, curr)}</div>
          <div className="text-gray-500 text-xs">{items.length} item{items.length !== 1 ? "s" : ""}</div>
        </div>

        <span className="text-gray-600 ml-1">{expanded ? "▲" : "▼"}</span>
      </button>

      {/* ---- Expanded details ---- */}
      {expanded && (
        <div className="border-t border-gray-800 px-4 pb-4">

          {/* == CUSTOMER INFO == */}
          <Section title="👤 Customer">
            <InfoRow label="Full Name"     value={customer?.fullName} />
            <InfoRow label="Phone"         value={customer?.phoneNumber} />
            <InfoRow label="Address"       value={customer?.address} />
            <InfoRow label="Delivery Area" value={customer?.deliveryArea} />
            <InfoRow label="District"      value={customer?.district} />
            {customer?.notes && (
              <InfoRow label="Notes" value={customer.notes} />
            )}
          </Section>

          {/* == ORDER ITEMS == */}
          <Section title={`🛍️ Items (${items.length})`}>
            {items.map((item, idx) => (
              <div key={idx}
                   className="bg-gray-800/60 rounded-lg p-3 mt-2 border border-gray-700">
                {/* Product image thumbnail */}
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.productName}
                    className="w-16 h-16 object-cover rounded-lg mb-2 border border-gray-700"
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                )}
                <div className="space-y-1">
                  <InfoRow label="Product"    value={item.productName} />
                  <InfoRow label="Category"   value={item.category} />
                  <InfoRow label="Slug"       value={item.slug} mono />
                  <InfoRow label="Quantity"   value={item.quantity} />
                  <InfoRow label="Unit Price" value={fmtPrice(item.unitPrice, curr)} />
                  <InfoRow label="Regular"    value={fmtPrice(item.regularPrice, curr)} />
                  <InfoRow label="Line Total" value={fmtPrice(item.lineTotal, curr)} />
                </div>
              </div>
            ))}
          </Section>

          {/* == PRICING == */}
          <Section title="💰 Pricing">
            <InfoRow label="Subtotal"      value={fmtPrice(subtotal, curr)} />
            <InfoRow label="Delivery Fee"  value={fmtPrice(deliveryFee, curr)} />
            <InfoRow label="Total"         value={fmtPrice(total, curr)} />
            <InfoRow label="Final Total"   value={fmtPrice(finalTotal, curr)} />
            <InfoRow label="Payment"       value={paymentMethod} />
          </Section>

          {/* == SEE MORE (Tracking & Timestamps) == */}
          <div className="mt-4 pt-3 border-t border-gray-800">
            <button
              type="button"
              onClick={() => setShowMore((p) => !p)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400
                         hover:text-blue-300 bg-gray-800/70 hover:bg-gray-800 border border-gray-700
                         px-3 py-1.5 rounded-lg transition-colors"
            >
              <span>{showMore ? "See Less" : "See More"}</span>
              <span className="text-[10px]">{showMore ? "▲" : "▼"}</span>
            </button>

            {showMore && (
              <div>
                {/* == TRACKING == */}
                {tracking && (
                  <Section title="📡 Tracking / Analytics">
                    <InfoRow label="Event ID"   value={tracking.eventId} mono />
                    <InfoRow label="FBP"        value={tracking.fbp} mono />
                    <InfoRow label="FBC"        value={tracking.fbc} mono />
                    <InfoRow label="FBC Source" value={tracking.fbcSource} />
                    <InfoRow label="Client IP"  value={tracking.clientIp} mono />
                    <InfoRow label="Source URL" value={tracking.sourceUrl} mono />
                    {tracking.utm && (
                      <>
                        <InfoRow label="UTM Source"   value={tracking.utm.source} />
                        <InfoRow label="UTM Medium"   value={tracking.utm.medium} />
                        <InfoRow label="UTM Campaign" value={tracking.utm.campaign} />
                        <InfoRow label="UTM Content"  value={tracking.utm.content} />
                        <InfoRow label="UTM Term"     value={tracking.utm.term} />
                      </>
                    )}
                  </Section>
                )}

                {/* == META == */}
                <Section title="🕐 Timestamps">
                  <InfoRow label="Created At"  value={fmtDate(createdAt)} />
                  <InfoRow label="Updated At"  value={fmtDate(updatedAt)} />
                  {uiUpdatedAt && (
                    <InfoRow label="UI Updated" value={fmtDate(uiUpdatedAt)} />
                  )}
                  <InfoRow label="UI Version"  value={uiVersion} />
                  <InfoRow label="Doc ID"      value={order._id?.toString()} mono />
                </Section>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
