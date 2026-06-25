import * as Yup from 'yup'
import { TFunction } from "i18next";

export interface AuthFormValues {
    username: string
    password: string
}

export const createAuthSchema = (t: TFunction) => Yup.object().shape({
    username: Yup.string()
        .trim()
        .required(t("auth.required")),
    password: Yup.string().trim()
        .required(t("auth.required")),
})
