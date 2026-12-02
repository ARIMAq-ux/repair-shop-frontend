// Yup-схемы валидации для форм авторизации (вход и регистрация).
// Все сообщения — на русском.
import * as yup from "yup";

export const AUTH_LIMITS = {
  usernameMin: 3,
  usernameMax: 50,
  passwordMin: 6,
  passwordMax: 100,
};

// Разрешённые символы имени пользователя: латиница, цифры, точка, дефис, подчёркивание.
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

export const loginSchema = yup.object().shape({
  username: yup
    .string()
    .trim()
    .required("Введите имя пользователя"),
  password: yup
    .string()
    .required("Введите пароль"),
});

export const registerSchema = yup.object().shape({
  username: yup
    .string()
    .trim()
    .required("Введите имя пользователя")
    .min(AUTH_LIMITS.usernameMin, `Имя пользователя должно содержать минимум ${AUTH_LIMITS.usernameMin} символа`)
    .max(AUTH_LIMITS.usernameMax, `Имя пользователя не должно превышать ${AUTH_LIMITS.usernameMax} символов`)
    .matches(USERNAME_PATTERN, "Имя пользователя может содержать только латинские буквы, цифры, точку, дефис и подчёркивание"),
  password: yup
    .string()
    .required("Введите пароль")
    .min(AUTH_LIMITS.passwordMin, `Пароль должен содержать минимум ${AUTH_LIMITS.passwordMin} символов`)
    .max(AUTH_LIMITS.passwordMax, `Пароль не должен превышать ${AUTH_LIMITS.passwordMax} символов`)
    .test("no-leading-trailing-spaces", "Пароль не должен начинаться или заканчиваться пробелом", function (value) {
      return value === undefined || value.trim().length === value.length;
    }),
  passwordConfirm: yup
    .string()
    .required("Подтвердите пароль")
    .oneOf([yup.ref("password")], "Пароли не совпадают"),
});
