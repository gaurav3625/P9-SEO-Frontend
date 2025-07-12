import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Container, Row, Col, Button, Spinner, Card } from "react-bootstrap";

export default function Profile() {
  const [user, setUser] = useState(null);
  const { token, logout } = useAuth();

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await axios.get("http://localhost:5000/api/auth/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(res.data);
      } catch (err) {
        logout(); // auto logout if token invalid
      }
    }

    fetchProfile();
  }, [token, logout]);

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={6}>
          {user ? (
            <Card>
              <Card.Body>
                <Card.Title>Welcome, {user.name}</Card.Title>
                <Card.Text>Email: {user.email}</Card.Text>
                <Button variant="danger" onClick={logout}>
                  Logout
                </Button>
              </Card.Body>
            </Card>
          ) : (
            <div className="text-center">
              <Spinner animation="border" />
              <p className="mt-2">Loading...</p>
            </div>
          )}
        </Col>
      </Row>
    </Container>
  );
}
