# Hang Liu's Arcade — CS5610 Project 4

## Live Game Night — Liar's Dice

A collection of interactive browser games built with SvelteKit, Svelte 5, Node.js, Hono, WebSocket, and MongoDB for Northeastern University's CS5610 Web Development course.

Project 4 introduces a real-time multiplayer Liar's Dice game with GitHub OAuth authentication.

## GitHub Repositories

- Frontend: https://github.com/HHHHHBTX/arcade/tree/project4
- Backend: https://github.com/HHHHHBTX/hhhhhbtx-arcade-api/tree/project4
- Game Logic Library: https://github.com/HHHHHBTX/arcade-core/tree/project4
- npm Package: https://www.npmjs.com/package/@hhhhhbtx/arcade-core

## Games and Features

- Crossword
- 2048
- Battleship
- Multiplayer Liar's Dice
- Email and password authentication
- GitHub OAuth authentication
- Real-time multiplayer rooms
- High score page
- Responsive game interfaces

## Liar's Dice

Liar's Dice is a real-time multiplayer game supporting 3–8 players.

Each player starts with five private dice. Players take turns raising the current bid or challenging the previous player's bid.

Ones are wild. Bids are ordered by quantity and then by face value.

When a challenge occurs, the server reveals the dice and determines the losing player. The losing player loses one die. Players with no remaining dice are eliminated, and the last remaining player wins.

### Multiplayer Features

- Room creation and invitation links
- Real-time game state synchronization
- Private dice for each player
- Server-side game rule validation
- Online and offline player indicators
- Disconnection and reconnection handling
- Disconnection timeout and forfeiture
- Round transitions and winner determination

## Selected Technical Challenge: GitHub OAuth

The selected technical challenge for Project 4 is OAuth authentication.

GitHub OAuth is implemented using the OAuth authorization code flow without a third-party hosted authentication service.

### Authentication Flow

1. The user selects Sign in with GitHub.
2. The frontend generates a cryptographically random state value.
3. The state is stored in a temporary HttpOnly cookie.
4. The user is redirected to GitHub for authorization.
5. The callback validates the authorization code and state.
6. The backend exchanges the authorization code for a GitHub access token.
7. The backend retrieves the authenticated GitHub user's profile.
8. The application creates or retrieves the corresponding local user account.
9. A local session is created and stored in MongoDB.
10. The user receives an HttpOnly session cookie and can participate in multiplayer games.

### Account Linking Strategy

GitHub accounts are identified using their unique GitHub user ID.

GitHub identities and email/password identities are maintained separately. Accounts are not automatically merged based on matching email addresses.

This prevents unauthorized account linking based solely on an email address.

Existing email/password registration and login remain available.

Both authentication methods use the same application session system and can access multiplayer games.

### Security

- Cryptographically random OAuth state values
- OAuth state validation
- Temporary OAuth state cookies
- Server-side access token exchange
- HttpOnly session cookies
- Secure cookies in HTTPS environments
- SameSite cookie protection
- SHA-256 session token hashing
- bcrypt password hashing
- Session expiration and logout invalidation
- Environment variables for sensitive credentials

GitHub client secrets and database credentials must never be committed to GitHub.

## Additional Feature: Canvas Animation

Although OAuth is the selected technical challenge, Canvas animations are also included to improve the gameplay experience.

The game includes:

- Dice rolling animations
- Bid progress animations
- Challenge reveal animations

Animations use requestAnimationFrame and are triggered by game state changes. Reduced-motion preferences are supported.

HTML controls and text-based game information remain available independently of Canvas.

## Real-Time Architecture

The application consists of three main components:

### SvelteKit Frontend

Provides the user interface, authentication pages, game rooms, game controls, and WebSocket client.

### Hono Backend

Handles authentication, WebSocket connections, multiplayer rooms, server-side game validation, and database access.

### Arcade Core

Provides reusable game logic independently of the frontend and backend frameworks.

The published package is:

`@hhhhhbtx/arcade-core@1.2.0`

The package includes game logic for 2048, Battleship, and Liar's Dice, with automated tests.

## WebSocket Protocol

Messages use JSON objects containing a type and payload.

Client message types:

- auth
- create
- join
- start
- bid
- challenge
- next

Server message types:

- ready
- state
- error

WebSocket authentication uses short-lived, single-use connection tickets.

Game rooms are maintained in server memory. Completed game results are stored in MongoDB.

## Getting Started

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
npm install
npm start
```

The frontend runs locally on port 5173, and the backend runs on port 3000.

### Frontend Environment Variables

```env
API_URL=http://localhost:3000
PUBLIC_WS_URL=ws://localhost:3000/ws/dice
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_REDIRECT_URI=http://localhost:5173/auth/github/callback
```

### Backend Environment Variables

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
SOCKET_SECRET=your_random_socket_secret
FRONTEND_URL=http://localhost:5173
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_REDIRECT_URI=http://localhost:5173/auth/github/callback
```

## Production Deployment

The production deployment uses separate Node.js services for the frontend and backend.

Frontend build command:

```bash
npm ci && npm run build
```

Frontend start command:

```bash
node build
```

Backend build command:

```bash
npm ci
```

Backend start command:

```bash
npm start
```

Production environment variables must use the deployed HTTPS and WSS addresses. The GitHub OAuth callback URL must match the production frontend callback route.

Production URLs will be added after deployment and verification.

## Accessibility and Responsive Design

The application includes semantic HTML, keyboard-accessible controls, visible focus indicators, responsive layouts, text-based game information, and reduced-motion support.

## Testing

Local testing has included:

- Email and password login
- GitHub OAuth login
- Three-player multiplayer rooms
- Starting a game
- Raising bids
- Challenging bids
- Dice reveal and round transitions
- Online and offline indicators
- Disconnection and reconnection
- Game completion

Production deployment, database persistence after server restart, and final accessibility testing remain to be verified.

## Author

Hang Liu

CS5610 — Web Development

Northeastern University