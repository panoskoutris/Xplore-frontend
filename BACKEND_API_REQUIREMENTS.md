# Backend API Requirements για Xplore Frontend

## 📋 Γενική Δομή Response

Όλα τα API endpoints πρέπει να επιστρέφουν responses με αυτή τη δομή:

```json
{
  "success": true,
  "data": { ... }  // ή [ ... ] για arrays
}
```

Σε περίπτωση error:
```json
{
  "success": false,
  "error": "Error message here"
}
```

---

## 🔐 AUTHENTICATION ENDPOINTS (MISSING - Να προστεθούν)

### POST /api/login
**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "John Doe",
      "age": 25,
      "bio": "Student",
      "role": "solver"  // or "gamemaster" or null
    },
    "token": "jwt_token_here"
  }
}
```

### POST /api/register
**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "age": 25,
  "bio": "Student"  // optional
}
```

**Response:** Ίδιο με login

---

## 👤 ACCOUNT ENDPOINTS

### GET /api/account/:id
**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "solver"
  }
}
```

### PUT /api/account/:id
**Request Body:**
```json
{
  "role": "solver"  // or "gamemaster"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "role": "solver"
  }
}
```

### DELETE /api/account/:id
**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Account deleted successfully"
  }
}
```

---

## 📚 STORY ENDPOINTS

### GET /api/account/:id/story ⚠️ CRITICAL
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "The Mystery Adventure",
      "description": "An exciting educational story",
      "difficulty": "medium",  // "easy", "medium", "hard"
      "panels": [
        {
          "id": 1,
          "content": "Panel content...",
          "order": 1
        }
      ],
      "riddles": [
        {
          "id": 1,
          "riddle_content": "What has keys but no locks?",
          "correct_answer": "piano"
        }
      ]
    }
  ]
}
```

### GET /api/account/:id/story/:story-id
**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "The Mystery Adventure",
    "description": "An exciting educational story",
    "difficulty": "medium",
    "panels": [ ... ],
    "riddles": [ ... ]
  }
}
```

---

## 📄 PANEL ENDPOINTS

### GET /api/account/:id/story/:story-id/panel
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "story_id": 1,
      "content": "You enter a dark room...",
      "order": 1,
      "image_url": "https://..."  // optional
    }
  ]
}
```

### GET /api/account/:id/story/:story-id/panel/:panel-id
**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "story_id": 1,
    "content": "You enter a dark room...",
    "order": 1,
    "riddles": [ ... ]  // riddles associated with this panel
  }
}
```

---

## 🧩 RIDDLE ENDPOINTS

### GET /api/account/:id/riddle ⚠️ MISSING
Gamemaster view - όλα τα riddles που έχει δημιουργήσει

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "riddle_type": "custom",  // "custom", "database", "default"
      "riddle_content": "What has keys but no locks?",
      "correct_answer": "piano",
      "hints": [
        {
          "id": 1,
          "hint_content": "Think about music"
        }
      ],
      "image_url": "data:image/png;base64,..."  // optional
    }
  ]
}
```

### POST /api/account/:id/story/:story-id/riddle
**Request Body:**
```json
{
  "role": "gamemaster",
  "riddle": {
    "riddle_type": "custom",
    "riddle_content": "What has keys but no locks?",
    "correct_answer": "piano",
    "answered": false,
    "hints": ["Think about music"],
    "image_url": "data:image/png;base64,..."  // optional
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "riddle_type": "custom",
    "riddle_content": "What has keys but no locks?",
    "correct_answer": "piano"
  }
}
```

### PUT /api/account/:id/story/:story-id/riddle/:riddle-id
**Request Body:**
```json
{
  "riddle_content": "Updated riddle",
  "correct_answer": "updated answer"
}
```

**Response:** Ίδιο με POST

---

## 💡 HINT ENDPOINTS

### GET /api/account/:id/story/:story-id/riddle/:riddle-id/hint/:hint-id
**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "riddle_id": 1,
    "hint_content": "Think about music",
    "order": 1
  }
}
```

---

## ✍️ ANSWER ENDPOINTS

### POST /api/account/:id/story/:story-id/riddle/:riddle-id/answer
**Request Body:**
```json
{
  "role": "solver",
  "answer": {
    "answer_text": "piano",
    "is_correct": false  // will be checked by backend
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "answer_text": "piano",
    "is_correct": true,
    "riddle_id": 1,
    "account_id": 1
  }
}
```

### GET /api/account/:id/answer ⚠️ MISSING
Gamemaster view - όλες οι απαντήσεις που έχουν δώσει οι solvers

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "answer_text": "piano",
      "is_correct": true,
      "riddle_id": 1,
      "solver": {
        "id": 2,
        "name": "John Solver"
      },
      "created_at": "2025-11-20T10:30:00Z"
    }
  ]
}
```

### GET /api/account/:id/answer/:answer-id ⚠️ MISSING
**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "answer_text": "piano",
    "is_correct": true,
    "riddle_id": 1,
    "account_id": 2
  }
}
```

### PUT /api/answer/:answer-id
Update answer correctness (μετά από manual check από gamemaster)

**Request Body:**
```json
{
  "is_correct": true
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "is_correct": true
  }
}
```

---

## 💌 INVITATION ENDPOINTS

### GET /api/account/:id/invitation ⚠️ MISSING - CRITICAL
Solver view - όλες οι προσκλήσεις που έχει λάβει

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "status": "PENDING",  // "PENDING", "ACCEPTED", "REJECTED"
      "message": "Join me in this story!",
      "from": {
        "id": 2,
        "name": "Alex Gamemaster",
        "email": "alex@example.com"
      },
      "story": {
        "id": 5,
        "title": "The Mystery Adventure"
      },
      "created_at": "2025-11-20T10:00:00Z"
    }
  ]
}
```

### POST /api/account/:id/invitation
Gamemaster στέλνει πρόσκληση

**Request Body:**
```json
{
  "role": "gamemaster",
  "Invitation": {
    "to": 3,  // solver account id
    "storyId": 5,
    "status": "PENDING",
    "message": "Join me in this story!"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "from_id": 2,
    "to_id": 3,
    "story_id": 5,
    "status": "PENDING",
    "message": "Join me in this story!"
  }
}
```

### PUT /api/account/:id/invitation/:invitation-id
Solver απαντά σε πρόσκληση

**Request Body:**
```json
{
  "status": "ACCEPTED"  // or "REJECTED"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "status": "ACCEPTED"
  }
}
```

---

## 🔴 CRITICAL MISSING ENDPOINTS

Αυτά τα endpoints **ΠΡΕΠΕΙ** να προστεθούν για να δουλέψει το frontend:

1. ✅ **POST /api/login** - Login authentication
2. ✅ **POST /api/register** - User registration  
3. ❌ **GET /api/account/:id/story** - **ΗΔΗ ΥΠΑΡΧΕΙ** αλλά επιστρέφει error
4. ❌ **GET /api/account/:id/riddle** - Get all riddles (για gamemaster)
5. ❌ **GET /api/account/:id/invitation** - **ΠΟΛΥ ΣΗΜΑΝΤΙΚΟ** για invitations modal
6. ❌ **GET /api/account/:id/answer** - Get all answers (για gamemaster)

---

## 🐛 ΓΙΑΤΙ ΔΕΝ ΒΛΕΠΕΙΣ TA STORIES

Το frontend καλεί: **GET /api/account/:id/story**

**Πρόβλημα:**
1. Το backend endpoint υπάρχει αλλά επιστρέφει error
2. Πιθανά issues:
   - CORS error (το backend δεν επιτρέπει requests από το frontend)
   - Το `user.id` από το mock login δεν είναι valid database ID
   - Το backend δεν έχει stories στη database
   - Το response format δεν είναι σωστό

**Λύση:**
1. Έλεγξε το browser console (F12) για CORS errors
2. Έλεγξε το backend log για το error
3. Δοκίμασε με Postman: `GET http://localhost:3000/api/account/1/story`
4. Βεβαιώσου ότι το backend επιστρέφει το σωστό format:
```json
{
  "success": true,
  "data": [ ... stories array ... ]
}
```

---

## 🔧 Frontend Configuration

**Base URL:** `http://localhost:3000/api` (από `.env`)

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {token}
```

**Timeout:** 10 seconds
