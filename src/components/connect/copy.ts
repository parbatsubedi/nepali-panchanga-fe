import { ApiError } from "@/lib/secure/api";

/** What went wrong and what to do, for each answer of the server. */
const errors: Record<string, string> = {
  CODE_INVALID: "कोड मिलेन वा पुरानो भयो। नयाँ कोड मगाउनुहोस्।",
  EMAIL_REJECTED: "यो इमेल स्वीकार हुँदैन। आफ्नो स्थायी इमेल लेख्नुहोस्।",
  ACCOUNT_EXISTS: "यो प्रयोगकर्ता नाम, नम्बर वा इमेल पहिले नै दर्ता छ। लग इन गर्नुहोस्।",
  LOGIN_FAILED: "नाम वा पासवर्ड मिलेन। फेरि हेर्नुहोस्।",
  NOT_REGISTERED: "यो Google खाता दर्ता छैन। पहिले खाता बनाउनुहोस्।",
  RATE_LIMITED: "धेरै पटक प्रयास भयो। केही मिनेटपछि फेरि गर्नुहोस्।",
  NOT_FOUND: "भेटिएन। प्रयोगकर्ता नाम वा कोड जाँच्नुहोस्।",
  NOT_A_CONTACT: "आफ्नो सम्पर्कमा भएका व्यक्ति मात्र थप्न मिल्छ।",
  FORBIDDEN: "तपाईंलाई यो गर्ने अनुमति छैन।",
  PUJA_FULL: "यो पूजा भरियो।",
  PUJA_ENDED: "यो पूजा सकिसक्यो।",
  GROUP_FULL: "समूह भरियो।",
  NO_DEVICE: "अर्को व्यक्तिको कुनै यन्त्र छैन, सन्देश पठाउन मिलेन।",
  TOO_MANY_DEVICES: "धेरै यन्त्र भए। पहिले एउटा हटाउनुहोस्।",
  CALLS_DISABLED: "सर्भरमा कल चालु गरिएको छैन।",
};

export function explain(error: unknown) {
  if (error instanceof ApiError) return errors[error.code] ?? error.message;
  if (error instanceof Error) {
    if (error.message === "unsupported-browser") return "यो ब्राउजरले सुरक्षित कल गर्न सक्दैन। नयाँ Chrome वा Firefox प्रयोग गर्नुहोस्।";
    if (error.name === "NotAllowedError") return "क्यामेरा वा माइक रोकिएको छ। ब्राउजरमा अनुमति दिनुहोस्।";
    if (error.name === "NotFoundError") return "क्यामेरा वा माइक भेटिएन।";
  }
  return "काम भएन। इन्टरनेट जाँचेर फेरि गर्नुहोस्।";
}
