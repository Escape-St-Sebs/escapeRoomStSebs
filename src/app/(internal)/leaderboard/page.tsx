"use client";
import moment from "moment";
import {
  Badge,
  Card,
  CardBody,
  Col,
  Container,
  OverlayTrigger,
  ProgressBar,
  Row,
  Spinner,
  Tab,
  Table,
  Tabs,
  Tooltip,
} from "react-bootstrap";
import { TrophyFill } from "react-bootstrap-icons";
import { api } from "~/trpc/react";

const MEDAL_COLORS: Record<number, string> = {
  1: "#d4af37",
  2: "#a8a9ad",
  3: "#b87333",
};

export default function Leaderboard() {
  const leaderboard = api.leaderboard.getLeaderboard.useQuery(undefined, {
    refetchInterval: 30_000,
  });
  const data = leaderboard.data;

  return (
    <Container>
      <Row className="d-flex justify-content-center py-2">
        <Col md={10} lg={8} xs={12}>
          <Card className="shadow">
            <CardBody>
              <h3 className="fw-bold text-uppercase mb-3 text-center">
                <TrophyFill color={MEDAL_COLORS[1]} /> Leaderboard
              </h3>

              {!data ? (
                <div className="my-5 text-center">
                  <Spinner animation="border" />
                </div>
              ) : !data.enabled ? (
                <p className="fs-5 my-5 text-center">
                  The leaderboard is not available right now.
                </p>
              ) : (
                <Tabs defaultActiveKey="most" className="mb-3" fill>
                  <Tab eventKey="most" title="Most Solved">
                    {data.players.length === 0 ? (
                      <p className="my-4 text-center">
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
                            <OverlayTrigger
                              key={p.rank}
                              placement="top"
                              overlay={
                                <Tooltip id={`last-solve-${p.rank}`}>
                                  {p.lastSolvedAt
                                    ? `Last solved ${moment(p.lastSolvedAt).format("MMM D, h:mm a")} (${moment(p.lastSolvedAt).fromNow()})`
                                    : "No solve time recorded"}
                                </Tooltip>
                              }
                            >
                              <tr tabIndex={0} style={{ cursor: "default" }}>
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
                            </OverlayTrigger>
                          ))}
                        </tbody>
                      </Table>
                    )}
                  </Tab>
                  <Tab eventKey="first" title="First Solves">
                    {data.firstSolves.length === 0 ? (
                      <p className="my-4 text-center">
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
            </CardBody>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
