import { formatDate, formatFileSize } from "@/lib/format";

// The product's facts set out as an inspection report: label, dotted leader, measured value
const Row = ({ label, children, highlight }) => (
  <div className="flex items-baseline gap-3 py-2.5">
    <dt className="shrink-0 text-ink-2">{label}</dt>
    <span className="mb-1 flex-1 border-b border-dotted border-rule-2" aria-hidden="true" />
    <dd className={highlight ? "num text-right text-lime" : "num text-right text-ink"}>{children}</dd>
  </div>
);

const InspectionReport = ({ product }) => {
  const size = formatFileSize(product.fileSize);
  return (
    <dl className="divide-y divide-rule/60">
      <Row label="Format">{product.fileType}</Row>
      <Row label="File size">
        {size.value}
        <span className="u">{size.unit}</span>
      </Row>
      <Row label="Category">{product.categoryName}</Row>
      <Row label="Sales">{product.totalSales}</Row>
      <Row label="Rating" highlight={product.reviewCount > 0}>
        {product.reviewCount > 0 ? `${Number(product.avgRating).toFixed(1)} / 5` : "No reviews yet"}
      </Row>
      <Row label="Listed">{formatDate(product.createdAt)}</Row>
      <Row label="Last updated">{formatDate(product.lastUpdatedAt || product.updatedAt || product.createdAt)}</Row>
    </dl>
  );
};

export default InspectionReport;
