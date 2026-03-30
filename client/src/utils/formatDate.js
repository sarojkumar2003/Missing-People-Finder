export const formatDate = (date) => {

  if (!date) return "";

  const newDate = new Date(date);

  return newDate.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

};