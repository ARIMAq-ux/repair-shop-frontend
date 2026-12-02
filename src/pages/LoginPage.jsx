import { Link, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/auth-context";
import { useFormik } from "formik";
import { loginSchema } from "../validation/authValidation";

function LoginPage() {
  const { isAuthenticated, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const formik = useFormik({
    initialValues: {
      username: "",
      password: "",
    },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      formik.setSubmitting(true);
      try {
        await signIn(values.username.trim(), values.password);
        navigate(location.state?.from || "/", { replace: true });
        formik.resetForm();
      } catch (err) {
        formik.setFormError(err.message || "Не удалось войти в систему");
        formik.setSubmitting(false);
      }
    },
  });

  // Уже авторизованный пользователь не должен видеть форму входа.
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const { values, errors, touched, handleSubmit, handleChange, handleBlur, isSubmitting } = formik;

  const showError = (name) => Boolean(errors[name] && touched[name]);

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleSubmit} noValidate>
        <h1>Вход в систему</h1>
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
            autoComplete="current-password"
            disabled={isSubmitting}
          />
          {showError("password") && <span className="error">{errors.password}</span>}
        </label>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Вход…" : "Войти"}
        </button>

        <p className="login-hint">
          Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
        </p>
        {import.meta.env.DEV && (
          <p className="login-hint">Тестовый доступ: admin / password</p>
        )}
      </form>
    </div>
  );
}

export default LoginPage;
