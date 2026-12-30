const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function hasErrors(errors) {
  if (!errors) return false;
  return Object.keys(errors).length > 0;
}

export function validateLogin({ identifier = "", password = "" } = {}) {
  const errors = {};
  if (!identifier.trim()) {
    errors.identifier = "Podaj nazwę użytkownika lub e-mail";
  }
  if (!password) {
    errors.password = "Podaj hasło";
  }
  return errors;
}

export function validateRegister({
  username = "",
  email = "",
  password = "",
  confirmPassword,
} = {}) {
  const errors = {};
  if (username.trim().length < 3 || username.trim().length > 50) {
    errors.username = "Nazwa użytkownika musi mieć od 3 do 50 znaków";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Podaj poprawny adres e-mail";
  }
  if (password.length < 8) {
    errors.password = "Hasło musi zawierać min. 8 znaków";
  }
  if (confirmPassword !== undefined) {
    if (confirmPassword !== password) {
      errors.confirmPassword = "Hasła nie są takie same";
    }
  }
  return errors;
}

export function validateReview({ email = "", rating, text = "" } = {}) {
  const errors = {};
  if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Podaj poprawny adres e-mail";
  }
  let r = Number(rating);
  if (!Number.isInteger(r) || r < 1 || r > 5) {
    errors.rating = "Wybierz ocenę od 1 do 5";
  }
  if (!text.trim()) {
    errors.text = "Treść opinii nie może być pusta";
  }
  return errors;
}

export function validateQuantity(quantity, stock) {
  if (stock <= 0) {
    return "Brak produktu w magazynie";
  }
  const q = Number(quantity);
  if (!Number.isInteger(q) || q < 1) {
    return "Podaj poprawną ilość (min. 1)";
  }
  if (q > stock) {
    return `Dostępne tylko ${stock} szt.`;
  }
  return null;
}
