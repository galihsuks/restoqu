export function formatDate(input: string) {
  const date = new Date(input);
  const day = String(date.getDate()).padStart(2, "0");
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return {
    date: `${day} ${month} ${year}`,
    time: `${hours}:${minutes}`,
  };
}
export function formatDateInv(input: string) {
  const date = new Date(input);
  const month = String(date.getMonth()).padStart(2, "0");
  const year = date.getFullYear();
  return `${month}/${year}`;
}
