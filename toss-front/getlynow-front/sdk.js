var sdk = window.TossFrontSDK;

/* Only used when this is opened in a normal browser for a preview; the terminal supplies real values. */
sdk.overrides({
  serialNumber: '000000000000000',
  merchant: {
    id: 0,
    name: 'GETLYNOW',
    businessNumber: '0000000000',
  },
});
