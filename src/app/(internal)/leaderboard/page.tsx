"use client";
import moment from "moment";
import { useContext } from "react";
import {
  Badge,
  Card,
  CardBody,
  Col,
  Container,
  ProgressBar,
  Row,
  Spinner,
  Tab,
  Table,
  Tabs,
} from "react-bootstrap";
import Image from "react-bootstrap/Image";
import { TrophyFill } from "react-bootstrap-icons";
import { api } from "~/trpc/react";
import { siteOptionsContext } from "../layoutStuff";

const MEDAL_COLORS: Record<number, string> = {
  1: "#d4af37",
  2: "#a8a9ad",
  3: "#b87333",
};

export default function Leaderboard() {
  const siteOptions = useContext(siteOptionsContext);
  const leaderboard = api.leaderboard.getLeaderboard.useQuery(undefined, {
    refetchInterval: 30_000,
  });
  const data = leaderboard.data;

  return (
    <div style={{ height: "100%", overflow: "auto" }}>
      <Container>
        <Row className="d-flex justify-content-center py-4">
          <Col md={10} lg={8} xs={12}>
            <Card className="shadow">
              <CardBody>
                <h2 className="fw-bold text-uppercase mb-2 text-center">
                  <Image
                    src={siteOptions.icon}
                    alt="Brand"
                    style={{ width: "2.5rem", display: "inline" }}
                  />{" "}
                  Leaderboard
                </h2>
                <p className="text-center text-body-secondary">
                  {siteOptions.title}
                </p>

                {!data ? (
                  <div className="text-center my-5">
                    <Spinner animation="border" />
                  </div>
                ) : !data.enabled ? (
                  <p className="text-center my-5 fs-5">
                    The leaderboard is not available right now.
                  </p>
                ) : (
                  <Tabs defaultActiveKey="most" className="mb-3" fill>
                    <Tab eventKey="most" title="Most Solved">
                      {data.players.length === 0 ? (
                        <p className="text-center my-4">
                          No one has solved a lock yet. Be the first!
                        </p>
                      ) : (
                        <Table hover responsive className="align-middle">
                          <thead>
                            <tr>
                              <th style={{ width: "3rem" }}>#</th>
                              <th>Player</th>
                              <th style={{ width: "40%" }}>Solved</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.players.map((p) => (
                              <tr key={p.rank}>
                                <td className="fw-bold">
                                  {MEDAL_COLORS[p.rank] ? (
                                    <TrophyFill
                                      color={MEDAL_COLORS[p.rank]}
                                      title={`#${p.rank}`}
                                    />
                                  ) : (
                                    p.rank
                                  )}
                                </td>
                                <td>{p.name}</td>
                                <td>
                                  <ProgressBar
                                    now={p.solved}
                                    max={Math.max(data.totalLocks, 1)}
                                    label={`${p.solved} / ${data.totalLocks}`}
                                    style={{ height: "1.25rem" }}
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      )}
                    </Tab>
                    <Tab eventKey="first" title="First Solves">
                      {data.firstSolves.length === 0 ? (
                        <p className="text-center my-4">
                          No locks have been solved yet.
                        </p>
                      ) : (
                        <Table hover responsive className="align-middle">
                          <thead>
                            <tr>
                              <th>Lock</th>
                              <th>First solved by</th>
                              <th>When</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.firstSolves.map((s) => (
                              <tr key={s.lockTitle + s.solvedAt.toISOString()}>
                                <td>
                                  <span
                                    title={s.pathName}
                                    style={{
                                      display: "inline-block",
                                      width: ".75rem",
                                      height: ".75rem",
                                      borderRadius: "50%",
                                      backgroundColor: s.pathColor,
                                      marginRight: ".5rem",
                                    }}
                                  />
                                  {s.lockTitle}{" "}
                                  {s.victoryLock ? (
                                    <Badge bg="success">First to escape!</Badge>
                                  ) : (
                                    ""
                                  )}
                                </td>
                                <td>{s.name}</td>
                                <td title={moment(s.solvedAt).format("LLL")}>
                                  {moment(s.solvedAt).format("MMM D, h:mm a")}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      )}
                    </Tab>
                  </Tabs>
                )}

                <p className="mb-0 mt-3 text-center">
                  <a href="/" className="text-primary fw-bold">
                    Back
                  </a>
                </p>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
