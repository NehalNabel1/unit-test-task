const request = require("supertest");
const app = require("../app");
const userModel = require("../models/user");
const todoModel = require("../models/todo");

let testUser;
let emptyUser;

beforeAll(async () => {
  testUser = await userModel.create({
    name: "John",
    email: "john@test.com",
    password: "123456",
  });

  emptyUser = await userModel.create({
    name: "Empty",
    email: "empty@test.com",
    password: "123456",
  });

  await todoModel.create({ title: "Todo 1", userId: testUser._id });
  await todoModel.create({ title: "Todo 2", userId: testUser._id });
});

afterAll(async () => {
  await userModel.deleteMany();
  await todoModel.deleteMany();
});

describe("testing:", () => {

  describe("users routes:", () => {

    it("get /search with valid name returns user", async () => {
      const res = await request(app).get("/users/search").query({ name: "John" });
      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe("John");
    });

    it("get /search with invalid name returns message", async () => {
      const res = await request(app).get("/users/search").query({ name: "ghost" });
      expect(res.status).toBe(200);
      expect(res.body.message).toBe("There is no user with name: ghost");
    });

    it("delete /  returns 200 and success message", async () => {
      const res = await request(app).delete("/users");
      expect(res.status).toBe(200);
      expect(res.body.message).toBe("users have been deleted successfully");
    });

  });

  describe("todos routes:", () => {

    it("patch / with id only returns error message", async () => {
      const todo = await todoModel.findOne({ userId: testUser._id });
      const res = await request(app).patch("/todos").send({ id: todo._id });
      expect(res.status).toBe(400);
      expect(res.body.message).toBeDefined();
    });

    it("patch / with id and title returns updated todo", async () => {
      const todo = await todoModel.findOne({ userId: testUser._id });
      const res = await request(app).patch("/todos").send({ id: todo._id, title: "Updated" });
      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe("Updated");
    });

    it("get /user returns all todos for user", async () => {
      const res = await request(app).get("/todos/user").query({ userId: testUser._id });
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(2);
    });

    it("get /user returns empty for user with no todos", async () => {
      const res = await request(app).get("/todos/user").query({ userId: emptyUser._id });
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(0);
    });

  });

});