/** Matches the real code path: katingin-bikes Financing.jsx and backend/routes/inquiries.js. */
export const inquirySteps = [
  {
    where: "Buyer’s phone",
    title: "The buyer presses Send",
    plain: "They picked a bike from the listings, so the form already knows which one they mean.",
    technical: "The listing passes the bike’s ID to a React form, which posts JSON to an Express API.",
  },
  {
    where: "Buyer’s phone",
    title: "The form checks itself",
    plain: "Missing details and missing consent are caught on the spot, before anything leaves the phone.",
    technical: "Browser validation covers required fields and the email format. The consent box is checked before the request.",
  },
  {
    where: "Server",
    title: "The server checks again",
    plain: "It doesn’t take the form’s word for it, and it makes the text safe to put in an email.",
    technical: "Required fields are validated again in Express, and every value is HTML-escaped before it reaches the template.",
  },
  {
    where: "Shop’s inbox",
    title: "The shop gets an email",
    plain: "The buyer, the bike and a link to its listing arrive in one message. Pressing Reply answers the buyer.",
    technical: "Sent through the Resend API with reply-to set to the buyer. If sending fails, the buyer sees an error and can try again.",
  },
  {
    where: "Database",
    title: "Only the count is kept",
    plain: "The owners can see which bikes draw interest. The buyer’s details are never saved in the database.",
    technical: "After the email succeeds, MongoDB counters go up for that bike and for where the visit came from.",
  },
] as const;
