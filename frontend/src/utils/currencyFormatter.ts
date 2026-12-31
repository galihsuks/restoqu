const rupiah = new Intl.NumberFormat("id-ID");

export const formatCurrency = (amount: number) => "Rp " + rupiah.format(amount);
