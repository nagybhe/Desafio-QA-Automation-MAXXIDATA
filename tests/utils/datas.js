function amanha() {
  const data = new Date();
  data.setUTCDate(data.getUTCDate() + 1);
  return data.toISOString().slice(0, 10);
}

module.exports = { amanha };
