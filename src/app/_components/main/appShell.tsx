"use client";
import { useContext } from "react";
import { ButtonGroup } from "react-bootstrap";
import Image from "react-bootstrap/Image";
import { isMobile } from "react-device-detect";
import NavButton from "./navButton";
import {
  sessionContext,
  siteOptionsContext,
} from "~/app/(internal)/layoutStuff";

/** Title bar on top, scrolling content in the middle, nav buttons on the bottom */
export default function AppShell({
  children,
  alwaysLoggedIn = false,
}: {
  children: React.ReactNode;
  /** Show the player nav even before the session check finishes (for /main) */
  alwaysLoggedIn?: boolean;
}) {
  const session = useContext(sessionContext);
  const siteOptions = useContext(siteOptionsContext);
  return (
    <div
      style={{
        display: "grid",
        height: "100%",
        maxHeight: "100%",
        overflow: "hidden",
        gridTemplateColumns: "1fr",
        gridTemplateRows: "min-content minmax(0, 1fr) min-content",
        gridTemplateAreas: `
                    'a'
                    'b'
                    'c'
                   `,
      }}
    >
      <div
        style={{
          gridArea: "a",
        }}
      >
        <h2 className="fw-bold border-bottom text-uppercase mb-2 pb-2 text-center ">
          <Image
            src={siteOptions.icon}
            alt="Brand"
            style={{
              width: "2.5rem",
              position: "relative",
              display: "inline",
            }}
          />{" "}
          {siteOptions.title}{" "}
          <Image
            src={siteOptions.icon}
            alt="Brand"
            style={{
              width: "2.5rem",
              position: "relative",
              display: "inline",
            }}
          />
        </h2>
      </div>
      <div
        className="overflow-auto"
        style={{
          gridArea: "b",
          padding: ".25rem",
          overflow: "hidden",
        }}
      >
        {children}
      </div>
      <div
        style={{
          gridArea: "c",
          textAlign: "center",
        }}
      >
        {alwaysLoggedIn || session.isLoggedIn ? (
          <ButtonGroup>
            <NavButton href="/main" iconName="HouseDoorFill">
              Home
            </NavButton>
            <NavButton href="/main/qr" iconName="QrCodeScan">
              Qrcode
            </NavButton>
            <NavButton href="/main/cards" iconName="FileLock2Fill">
              Cards
            </NavButton>
            <NavButton href="/main/locks" iconName="LockFill">
              Locks
            </NavButton>
            {siteOptions.leaderboardEnabled ? (
              <NavButton href="/leaderboard" iconName="TrophyFill">
                Leaders
              </NavButton>
            ) : (
              ""
            )}
            {session.isAdmin && !isMobile ? (
              <NavButton href="/main/admin" iconName="PersonFillGear">
                Admin
              </NavButton>
            ) : (
              ""
            )}
            <NavButton
              iconName="BoxArrowRight"
              href="/"
              onClick={session.logout}
            >
              Logout
            </NavButton>
          </ButtonGroup>
        ) : (
          <ButtonGroup>
            <NavButton href="/" iconName="HouseDoorFill">
              Home
            </NavButton>
            <NavButton href="/leaderboard" iconName="TrophyFill">
              Leaders
            </NavButton>
            <NavButton href="/signin" iconName="BoxArrowInRight">
              Login
            </NavButton>
          </ButtonGroup>
        )}
      </div>
    </div>
  );
}
