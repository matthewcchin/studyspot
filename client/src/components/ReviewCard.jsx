const ReviewCard = ({ review }) => (
  <article className="review-card">
    <div className="review-card__header">
      <div>
        <h4>{review.user_name}</h4>
        <p className="review-meta">{review.work_time || "Flexible"}</p>
      </div>
      <span className="review-rating">{review.rating}/5</span>
    </div>
    <p>{review.notes}</p>
  </article>
);

export default ReviewCard;
