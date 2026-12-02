import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/auth-context";
import { useFormik } from "formik";
import { registerSchema } from "../validation/authValidation";

function RegisterPage() {
  const { isAuthenticated, signUp } = useAuth();

  const formik = useFormik({
    initialValues: {
      username: "",
      password: "",
      passwordConfirm: "",
    },
    validationSchema: registerSchema,
    onSubmit: async (values) => {
      formik.setSubmitting(true);
      try {
        await signUp(values.username.trim(), values.password);
        formik.resetForm();
      } catch (err) {
        formik.setFormError(err.message || "Не удалось зарегистрироваться");
        formik.setSubmitting(false);
      }
    },
  });

  // Уже авторизованный пользователь не должен видеть форму регистрации.
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const { values, errors, touched, handleSubmit, handleChange, handleBlur, isSubmitting } = formik;

  const showError = (name) => Boolean(errors[name] && touched[name]);

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleSubmit} noValidate>
        <h1>Регистрация</h1>
        <p className="login-subtitle">Учёт заявок на ремонт техники</p>

        {formik.formError && <p className="error">{formik.formError}</p>}

        <label>
          Имя пользователя
          <input
            name="username"
            value={values.username}
            onChange={handleChange}
            onBlur={handleBlur}
            autoComplete="username"
            disabled={isSubmitting}
          />
          {showError("username") && <span className="error">{errors.username}</span>}
        </label>

        <label>
          Пароль
          <input
            name="password"
            type="password"
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            autoComplete="new-password"
            disabled={isSubmitting}
          />
          {showError("password") && <span className="error">{errors.password}</span>}
        </label>

        <label>
          Подтверждение пароля
          <input
            name="passwordConfirm"
            type="password"
            value={values.passwordConfirm}
            onChange={handleChange}
            onBlur={handleBlur}
            autoComplete="new-password"
            disabled={isSubmitting}
          />
          {showError("passwordConfirm") && (
            <span className="error">{errors.passwordConfirm}</span>
          )}
        </label>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Регистрация…" : "Зарегистрироваться"}
        </button>

        <p className="login-hint">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </form>
    </div>
  );
}

export default RegisterPage;
