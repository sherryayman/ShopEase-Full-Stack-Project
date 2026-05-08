const STEPS = [
  { key: 'pending', label: 'Pending', icon: '📝' },
  { key: 'processing', label: 'Processing', icon: '📦' },
  { key: 'shipped', label: 'Shipped', icon: '🚚' },
  { key: 'delivered', label: 'Delivered', icon: '✅' },
];

export default function OrderStatusTracker({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="alert alert-danger text-center">
        <strong>❌ Order Cancelled</strong>
      </div>
    );
  }

  const currentIndex = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="d-flex justify-content-between position-relative px-2 py-3">
      <div
        className="position-absolute bg-light"
        style={{ height: '4px', top: '32px', left: '10%', right: '10%', zIndex: 0 }}
      ></div>
      <div
        className="position-absolute bg-success"
        style={{
          height: '4px',
          top: '32px',
          left: '10%',
          width: `${(currentIndex / (STEPS.length - 1)) * 80}%`,
          transition: 'width 0.3s',
          zIndex: 0,
        }}
      ></div>

      {STEPS.map((step, idx) => (
        <div
          key={step.key}
          className="text-center position-relative"
          style={{ flex: 1, zIndex: 1 }}
        >
          <div
            className={`rounded-circle d-inline-flex align-items-center justify-content-center ${
              idx <= currentIndex ? 'bg-success text-white' : 'bg-light text-muted'
            }`}
            style={{ width: '50px', height: '50px', fontSize: '1.5rem' }}
          >
            {step.icon}
          </div>
          <div className={`mt-2 small ${idx <= currentIndex ? 'fw-bold' : 'text-muted'}`}>
            {step.label}
          </div>
        </div>
      ))}
    </div>
  );
}
