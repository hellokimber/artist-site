const tagHost = 'https://www.googletagmanager.com';
const measurementHosts = `${tagHost} https://*.google-analytics.com`;
const analyticsSources = {
  'script-src': tagHost,
  'img-src': measurementHosts,
  'connect-src': `${measurementHosts} https://analytics.google.com`
};

export function withAnalyticsPolicy(policy) {
  return policy.split('; ').map(directive => {
    const sources = analyticsSources[directive.split(' ')[0]];
    return sources ? `${directive} ${sources}` : directive;
  }).join('; ');
}
