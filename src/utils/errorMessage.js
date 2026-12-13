export const errorMessage = (error, fallback) => {
  if (!error.response) return "We can't reach the server. Try again.";
  const data = error.response.data;
  if (typeof data === "string" && data) return data;
  return (data?.errors && Object.values(data.errors)[0]?.[0]) || fallback;
};