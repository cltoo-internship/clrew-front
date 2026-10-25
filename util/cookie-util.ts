export const deleteCookieSafely = (name: string) => {
  try {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  } catch (e) {
    console.log(e);
  }
};

// next-intl 이 저장하는 NEXT_LOCALE 쿠키에서 현재 로케일을 읽는다
export const getLocaleFromCookieSafely = () => {
  try {
    const match = document.cookie.match(/(^| )NEXT_LOCALE=([^;]+)/);
    return match ? match[2] : "ko";
  } catch (e) {
    console.log(e);
    return "ko";
  }
};
