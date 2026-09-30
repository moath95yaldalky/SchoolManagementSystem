// Import Dependencies
import { EnvelopeIcon, LockClosedIcon } from "@heroicons/react/24/outline";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

// Local Imports
import Logo from "@/assets/appLogo.svg?react";
import { Button, Card, Checkbox, Input, InputErrorMsg } from "@/components/ui";
import { LanguageSelector } from "@/components/template/LanguageSelector";
import { useAuthContext } from "@/app/contexts/auth/context";
import { AuthFormValues, createAuthSchema } from "./schema";
import { Page } from "@/components/shared/Page";
import { IS_KEYCLOAK_AUTH_ENABLED } from "@/configs/auth";

// ----------------------------------------------------------------------

export default function SignIn() {
  const { login, errorMessage } = useAuthContext();
  const { t } = useTranslation();
  const keycloakRedirectStarted = useRef(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(createAuthSchema(t)),
    defaultValues: {
      username: "admin@school.local",
      password: "Admin#2026!",
    },
  });

  const onSubmit = (data: AuthFormValues) => {
    login({
      username: data.username,
      password: data.password,
    });
  };

  useEffect(() => {
    if (!IS_KEYCLOAK_AUTH_ENABLED || keycloakRedirectStarted.current) {
      return;
    }

    keycloakRedirectStarted.current = true;
    login({
      username: "",
      password: "",
    });
  }, [login]);

  if (IS_KEYCLOAK_AUTH_ENABLED) {
    return (
      <Page title={t("auth.pageTitle")}>
        <></>
      </Page>
    );
  }

  return (
    <Page title={t("auth.pageTitle")}>
      <main className="min-h-100vh grid w-full grow grid-cols-1 place-items-center">
        <div className="absolute top-5 right-5 z-10 rtl:right-auto rtl:left-5">
          <LanguageSelector variant="surface" />
        </div>
        <div className="w-full max-w-[26rem] p-4 sm:px-5">
          <div className="text-center">
            <Logo className="mx-auto size-16" />
            <div className="mt-4">
              <h2 className="text-2xl font-semibold text-gray-600 dark:text-dark-100">
                {t("app.name")}
              </h2>
              <p className="text-gray-400 dark:text-dark-300">
                {t("auth.subtitle")}
              </p>
            </div>
          </div>
          <Card className="mt-5 rounded-lg p-5 lg:p-7">
            <>
                <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
                  <div className="space-y-4">
                    <Input
                      label={t("auth.username")}
                      placeholder={t("auth.usernamePlaceholder")}
                      prefix={
                        <EnvelopeIcon
                          className="size-5 transition-colors duration-200"
                          strokeWidth="1"
                        />
                      }
                      {...register("username")}
                      error={errors?.username?.message}
                    />
                    <Input
                      label={t("auth.password")}
                      placeholder={t("auth.passwordPlaceholder")}
                      type="password"
                      prefix={
                        <LockClosedIcon
                          className="size-5 transition-colors duration-200"
                          strokeWidth="1"
                        />
                      }
                      {...register("password")}
                      error={errors?.password?.message}
                    />
                  </div>

                  <div className="mt-2">
                    <InputErrorMsg
                      when={(errorMessage && errorMessage !== "") as boolean}
                    >
                      {errorMessage ? t("auth.loginFailed") : ""}
                    </InputErrorMsg>
                  </div>

                  <div className="mt-4 flex items-center justify-between space-x-2">
                    <Checkbox label={t("auth.rememberMe")}/>
                    <a
                      href="##"
                      className="text-xs text-gray-400 transition-colors hover:text-gray-800 focus:text-gray-800 dark:text-dark-300 dark:hover:text-dark-100 dark:focus:text-dark-100"
                    >
                      {t("auth.forgotPassword")}
                    </a>
                  </div>

                  <Button type="submit" className="mt-5 w-full" color="primary">
                    {t("auth.signIn")}
                  </Button>
                </form>
                <div className="mt-4 text-center text-xs-plus">
                  <p className="line-clamp-1">
                    <span>{t("auth.needAccess")}</span>{" "}
                    <a
                      className="text-primary-600 transition-colors hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-600"
                      href="mailto:admin@school.local"
                    >
                      {t("auth.contactAdministrator")}
                    </a>
                  </p>
                </div>
                <div className="my-7 flex items-center space-x-3 text-xs rtl:space-x-reverse">
                  <div className="h-px flex-1 bg-gray-200 dark:bg-dark-500"></div>
                  <p>{t("auth.or")}</p>
                  <div className="h-px flex-1 bg-gray-200 dark:bg-dark-500"></div>
                </div>
                <div className="flex gap-4">
                  <Button className="h-10 flex-1 gap-3" variant="outlined">
                    <img
                      className="size-5.5"
                      src="/images/logos/google.svg"
                      alt="logo"
                    />
                    <span>Google</span>
                  </Button>
                  <Button className="h-10 flex-1 gap-3" variant="outlined">
                    <img
                      className="size-5.5"
                      src="/images/logos/github.svg"
                      alt="logo"
                    />
                    <span>Github</span>
                  </Button>
                </div>
              </>
          </Card>
          <div className="mt-8 flex justify-center text-xs text-gray-400 dark:text-dark-300">
            <a href="##">{t("auth.privacyNotice")}</a>
            <div className="mx-2.5 my-0.5 w-px bg-gray-200 dark:bg-dark-500"></div>
            <a href="##">{t("auth.terms")}</a>
          </div>
        </div>
      </main>
    </Page>
  );
}
