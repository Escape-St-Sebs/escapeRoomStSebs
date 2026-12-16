"use client";
import { useContext, useEffect } from "react";
import AppShell from "../../_components/main/appShell";
import {
  sessionContext,
  siteOptionsContext,
  swalContext,
} from "../layoutStuff";
import React from "react";
import moment from "moment";

export default function Layout({ children }: { children: React.ReactNode }) {
  const session = useContext(sessionContext);
  const siteOptions = useContext(siteOptionsContext);
  const swal = useContext(swalContext);
  useEffect(() => {
    if (
      siteOptions.openTime.getTime() > new Date().getTime() &&
      !session.isAdmin
    ) {
      swal({
        cancelButton: false,
        confirmButton: false,
        icon: "info",
        title: "We are not open yet",
        allowClickOut: false,
        allowEscape: false,
        mainText:
          "Come back " +
          moment(siteOptions.openTime).fromNow() +
          " Opens " +
          moment(siteOptions.openTime).format("MMMM Do YYYY, h:mm:ss a"),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteOptions.openTime]);
  return <AppShell alwaysLoggedIn>{children}</AppShell>;
}
