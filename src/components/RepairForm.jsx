import { useSelector } from "react-redux";
import { useFormik } from "formik";
import { STATUS_OPTIONS } from "../constants/statuses";
import { makeSelectDevicesByClient } from "../features/repairs/repairsSelectors";
import { repairSchema } from "../validation/repairValidation";

// Экземпляр селектора создаётся один раз на уровне модуля, чтобы его внутренний
// кэш (reselect 5 хранит последний вызов) не сбрасывался при каждом рендере.
const selectClientDevices = makeSelectDevicesByClient();

const emptyForm = {
  problemDescription: "",
  clientId: "",
  deviceId: "",
  status: "NEW",
};

// Форма работает в двух режимах: создание (editing = null) и редактирование.
// Управление состоянием и валидация — через Formik + Yup.
function RepairForm({ clients, editing, onSubmit, onCancel }) {
  const formik = useFormik({
    initialValues: editing
      ? {
          problemDescription: editing.problemDescription || "",
          clientId: String(editing.clientId ?? ""),
          deviceId: String(editing.deviceId ?? ""),
          status: editing.status || "NEW",
        }
      : emptyForm,
    validationSchema: repairSchema,
    enableReinitialize: true,
    onSubmit: (values) => {
      onSubmit({
        clientId: Number(values.clientId),
        deviceId: Number(values.deviceId),
        problemDescription: values.problemDescription.trim(),
        status: values.status,
      });
      if (!editing) {
        formik.resetForm(emptyForm);
      }
    },
  });

  const { values, errors, touched, handleSubmit, setFieldValue, isSubmitting } =
    formik;

  const clientDevices = useSelector((state) =>
    selectClientDevices(state, values.clientId)
  );

  // При смене клиента сбрасываем устройство — список устройств зависит от клиента.
  const handleChange = (event) => {
    const { name, value } = event.target;
    if (name === "clientId") {
      setFieldValue("clientId", value);
      setFieldValue("deviceId", "");
    } else {
      setFieldValue(name, value);
    }
  };

  const showError = (name) => Boolean(errors[name] && touched[name]);

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <h2>{editing === null ? "Новая заявка" : "Редактирование"}</h2>

      <textarea
        name="problemDescription"
        placeholder="Что сломано (описание)"
        value={values.problemDescription}
        onChange={handleChange}
        onBlur={formik.handleBlur}
        rows={2}
        maxLength={1000}
        disabled={isSubmitting}
      />
      {showError("problemDescription") && (
        <span className="error">{errors.problemDescription}</span>
      )}

      <select
        name="clientId"
        value={values.clientId}
        onChange={handleChange}
        onBlur={formik.handleBlur}
        disabled={isSubmitting}
      >
        <option value="">— выберите клиента —</option>
        {clients.map((client) => (
          <option key={client.id} value={client.id}>
            {client.fullName}
          </option>
        ))}
      </select>
      {showError("clientId") && <span className="error">{errors.clientId}</span>}

      <select
        name="deviceId"
        value={values.deviceId}
        onChange={handleChange}
        onBlur={formik.handleBlur}
        disabled={!values.clientId || isSubmitting}
      >
        <option value="">— выберите устройство —</option>
        {clientDevices.map((device) => (
          <option key={device.id} value={device.id}>
            {device.brand} {device.model}
          </option>
        ))}
      </select>
      {showError("deviceId") && <span className="error">{errors.deviceId}</span>}

      <select
        name="status"
        value={values.status}
        onChange={handleChange}
        onBlur={formik.handleBlur}
        disabled={isSubmitting}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {showError("status") && <span className="error">{errors.status}</span>}

      <div className="buttons">
        <button type="submit" disabled={isSubmitting}>
          {editing === null ? "Добавить" : "Сохранить"}
        </button>
        {editing !== null && (
          <button type="button" onClick={onCancel} disabled={isSubmitting}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}

export default RepairForm;
