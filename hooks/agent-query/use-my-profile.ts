import { useCallback } from "react";

import { StatusCodes } from "http-status-codes";
import { useRecoilState } from "recoil";

import { ACCESS_TOKEN_COOKIE_NAME } from "@/constants/auth";
import { LoginResponse } from "@/core/auth/types";
import { MemberAgent } from "@/lib/agent/wrapper/member/member-agent";
import { myProfileState } from "@/recoil/auth";
import {
  deleteCookieSafely,
  getCookieSafely,
  setCookieSafely,
} from "@/util/cookie-util";
import { ApiRequestError, handleApiErrorToast } from "@/util/error-utils";

export function useMyProfile() {
  const [{ myProfile, isLoaded }, setState] = useRecoilState(myProfileState);

  const clearProfile = useCallback(
    () => setState({ myProfile: null, isLoaded: true }),
    [setState],
  );

  const signOut = useCallback(() => {
    deleteCookieSafely(ACCESS_TOKEN_COOKIE_NAME);
    clearProfile();
  }, [clearProfile]);

  const reloadMyProfile = useCallback(async () => {
    if (!getCookieSafely(ACCESS_TOKEN_COOKIE_NAME)) {
      clearProfile();
      return;
    }

    try {
      const response = await MemberAgent.getMyProfile();

      if (response.data) {
        setState({ myProfile: response.data, isLoaded: true });
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      // 만료·잘못된 토큰이면 비로그인 상태로 되돌린다
      if (
        error instanceof ApiRequestError &&
        error.status === StatusCodes.UNAUTHORIZED
      ) {
        deleteCookieSafely(ACCESS_TOKEN_COOKIE_NAME);
      }
      clearProfile();
      handleApiErrorToast(error);
    }
  }, [clearProfile, setState]);

  const signIn = useCallback(
    async ({ accessToken, expiresIn }: LoginResponse) => {
      setCookieSafely(ACCESS_TOKEN_COOKIE_NAME, accessToken, expiresIn);
      await reloadMyProfile();
    },
    [reloadMyProfile],
  );

  return {
    myProfile,
    isLoaded,
    isLoggedIn: myProfile !== null,
    // 로그인 회원이 바뀌면 바뀐다 (확인 전이면 null). "…ByMe" 응답을 받는 훅은 이 값이 바뀌면 다시 부른다.
    sessionKey: isLoaded ? `member-${myProfile?.id ?? "guest"}` : null,
    reloadMyProfile,
    signIn,
    signOut,
  };
}
