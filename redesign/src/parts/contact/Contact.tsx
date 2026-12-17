import { createFormMeasurement } from '@/utils/growth-form';
import { LocalizedAnchor } from '@/components/localizedLinks';
import Layout from '@/components/layout/commonLayout';
import clsx from 'clsx';
import Head from 'next/head';
import { Trans, useTranslation } from 'react-i18next';
import { HubspotProvider, useHubspotForm } from 'next-hubspot';
import { useMemo, useRef } from 'react';
import classes from '@/styles/contact.module.css';
import { CLOUD_SIGNUP_LINK } from '@/consts';
import { LanguageEnum } from '@/types/localization';

type Props = {
  locale: LanguageEnum;
};

export function Contact(props: Props) {
  return (
    <HubspotProvider strategy="lazyOnload">
      <ContactContent {...props} />
    </HubspotProvider>
  );
}

function ContactContent(props: Props) {
  const { locale = LanguageEnum.ENGLISH } = props;
  const { t } = useTranslation('contact', { lng: locale });

  const measurement = useRef(createFormMeasurement('502c706c-5251-4d2f-8209-aad5da707115'));
  const { isFormCreated, error } = useHubspotForm({
    portalId: '24054828',
    formId: '502c706c-5251-4d2f-8209-aad5da707115',
    target: '#hubspot-form',
    onFormSubmit: () => measurement.current.attempt(),
    onFormSubmitted: () => measurement.current.success(),
  });

  const formContentHtml = useMemo(() => {
    if (error) {
      return <p className={classes.status} role="alert">{t('form.error')}</p>;
    }
    return isFormCreated ? null : (
      <p className={classes.status} role="status">
        {t('form.loading')}
      </p>
    );
  }, [isFormCreated, error, t]);

  return (
    <Layout>
      <Head>
        <title>{t('title')} | Milvus</title>
        <meta name="description" content={t('desc').replace(/<[^>]*>/g, '')} />
        <meta property="og:title" content={t('title') + ' | Milvus'} />
        <meta property="og:description" content={t('desc').replace(/<[^>]*>/g, '')} />
      </Head>
      <main className={clsx('section-hero', classes.contact)}>
        <div className={clsx('section-shell', classes.layout)}>
          <div className={classes.intro}>
            <h1 className="section-heading">{t('title')}</h1>
            <p className="section-lead">
              <Trans
                t={t}
                i18nKey="desc"
                components={[
                  <LocalizedAnchor
                    key="cloud"
                    href={CLOUD_SIGNUP_LINK}
                    data-utm-campaign="milvus_contact_us"
                    data-utm-content="contact"
                    target="_blank"
                  ></LocalizedAnchor>,
                  <LocalizedAnchor
                    key="zilliz"
                    href="https://zilliz.com"
                    target="_blank"
                  ></LocalizedAnchor>,
                ]}
              />
            </p>
          </div>
          <div className={classes.form}>
            <div
              id="hubspot-form"
              onInputCapture={() => measurement.current.start()}
              onInvalidCapture={() => measurement.current.error('validation')}
            >
              {formContentHtml}
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
}
