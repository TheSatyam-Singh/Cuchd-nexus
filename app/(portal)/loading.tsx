export default function Loading() {
  return (<div aria-label="Loading" aria-busy="true">
    {[0, 1, 2].map(i => (
      <div className="skeleton" key={i}>
        <div className="row" style={{ marginBottom: 14 }}>
          <div className="sk" style={{ width: 40, height: 40, borderRadius: "50%" }} />
          <div style={{ flex: 1 }}><div className="sk" style={{ height: 14, width: "40%", marginBottom: 8 }} />
          <div className="sk" style={{ height: 12, width: "25%" }} /></div>
        </div>
        <div className="sk" style={{ height: 14, marginBottom: 8 }} />
        <div className="sk" style={{ height: 14, width: "80%" }} />
      </div>
    ))}
  </div>);
}
