// A copy of a list with one entry in another place.
export const moved = (entries, from, to) => {
  const next = [...entries];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};
