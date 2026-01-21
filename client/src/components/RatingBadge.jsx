const RatingBadge = ({ rating, count }) => {
  const value = rating ? Number(rating).toFixed(1) : "New";
  return (
    <div className="rating-badge">
      <span className="rating-value">{value}</span>
      <span className="rating-meta">{count ? `${count} reviews` : "No reviews yet"}</span>
    </div>
  );
};

export default RatingBadge;
