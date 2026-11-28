export function accountTypeLabel(accountType: string) {
  switch (accountType) {
    case "SAVINGS":
      return "Savings Account";
    case "CURRENT":
      return "Current Account";
    case "BUSINESS":
      return "Business Account";
    default:
      return "Bank Account";
  }
}
