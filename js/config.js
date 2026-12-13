// GLITZ! site settings.
window.GLITZ_CONFIG = {
  // After installing the Google script (apps-script/README.md), paste its web app URL here.
  // Left empty, the site uses data/dates.json and data/galerie.json instead.
  dataUrl: "",
  // Concert dates: Google Sheet "Concerts - pour site web", published to the web as CSV.
  // If it can't be read or is empty, the site falls back to data/dates.json.
  datesCsv: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRCpUYnzWyPCxcta0HkZ7qpSpsdEJyLl_wes6zKzBFDR8huvRze7EcjZyjm9IfwaNPS21IJJX2pfews/pub?output=csv",
  // Chosen look, one letter per block (menu, accueil, en un clic, à propos, dates, écouter, The Voice,
  // chanteuses, galerie, contact, police). Try others with ?choix at the end of the address.
  styles: "bbcbbabbbbb"
};
