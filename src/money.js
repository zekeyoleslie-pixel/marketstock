// whole XAF only, with a space between thousands (4 500)
function formatXaf(amount) {
  return String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

module.exports = { formatXaf };
