// RF-11 Reportes y estadísticas para la gerencia.

export function buildReports({ reservations, reviews, routes, operators, stations }, { from, to } = {}) {
  const inRange = (d) => (!from || d >= from) && (!to || d <= to);
  const res = reservations.filter((r) => r.status !== 'cancelada' && inRange(r.date));
  const revs = reviews.filter((r) => inRange(r.date));

  const totalRevenue = res.reduce((s, r) => s + r.amount, 0);

  const revenueByOperator = operators
    .map((op) => {
      const gross = res.filter((r) => r.operatorId === op.id).reduce((s, r) => s + r.amount, 0);
      return { id: op.id, name: op.name, gross, commission: Math.round(gross * (op.commission || 0)) };
    })
    .sort((a, b) => b.gross - a.gross);

  const routeCount = {};
  res.forEach((r) => { if (r.routeId) routeCount[r.routeId] = (routeCount[r.routeId] || 0) + 1; });
  const topRoutes = routes
    .map((rt) => ({ id: rt.id, name: rt.name, count: routeCount[rt.id] || 0 }))
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count);

  const avgRating = revs.length ? Math.round((revs.reduce((s, r) => s + r.rating, 0) / revs.length) * 10) / 10 : 0;
  const ratingDist = [5, 4, 3, 2, 1].map((n) => ({ stars: n, count: revs.filter((r) => r.rating === n).length }));

  const fleet = stations.map((s) => {
    const inUse = s.capacity - s.available;
    return { id: s.id, name: s.name, capacity: s.capacity, available: s.available, inUse, usage: Math.round((inUse / s.capacity) * 100) };
  });
  const totalCap = stations.reduce((s, x) => s + x.capacity, 0);
  const totalInUse = fleet.reduce((s, x) => s + x.inUse, 0);

  return {
    reservationsCount: res.length,
    totalRevenue,
    revenueByOperator,
    topRoutes,
    avgRating,
    reviewsCount: revs.length,
    ratingDist,
    fleet,
    fleetUsage: totalCap ? Math.round((totalInUse / totalCap) * 100) : 0,
  };
}

export const clp = (n) => '$' + Math.round(n).toLocaleString('es-CL');
