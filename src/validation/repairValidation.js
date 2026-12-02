// Схема валидации формы заявки на ремонт (RepairForm).
// Все сообщения — на русском.
import * as yup from "yup";
import { STATUS_OPTIONS } from "../constants/statuses";

const allowedStatuses = STATUS_OPTIONS.map((option) => option.value);

export const repairSchema = yup.object().shape({
  problemDescription: yup
    .string()
    .trim()
    .required("Опишите, что сломано")
    .max(1000, "Описание не должно превышать 1000 символов"),
  clientId: yup
    .string()
    .required("Выберите клиента")
    .test("is-number", "Клиент должен быть выбран", (value) => {
      return value !== undefined && value !== "" && !isNaN(Number(value));
    }),
  deviceId: yup
    .string()
    .required("Выберите устройство")
    .test("is-number", "Устройство должно быть выбрано", (value) => {
      return value !== undefined && value !== "" && !isNaN(Number(value));
    }),
  status: yup
    .string()
    .required("Выберите статус")
    .oneOf(allowedStatuses, "Неверный статус заявки"),
});
