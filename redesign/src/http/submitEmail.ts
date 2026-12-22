const endpoint =
  'https://api.hsforms.com/submissions/v3/integration/submit/24054828/62189c92-f957-4834-9b90-596c8a00dff4';

export const submitHubspotForm = async (params: {
  email: string;
}): Promise<{ statusCode: number }> => {
  const data = {
    context: typeof window === 'undefined' ? undefined : {
      pageUri: window.location.origin + window.location.pathname,
      pageName: document.title.slice(0, 200),
    },
    fields: [
      {
        name: 'email',
        value: params.email,
      },
    ],
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`Subscription failed (${response.status})`);
  return { statusCode: response.status };
};
