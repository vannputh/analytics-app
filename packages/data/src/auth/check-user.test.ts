import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { findAuthUserByEmail } from "./check-user"

describe("findAuthUserByEmail", () => {
  it("finds existing users across paginated auth admin results", async () => {
    const listUsersCalls: number[] = []

    const result = await findAuthUserByEmail(async (params) => {
      listUsersCalls.push(params?.page ?? 0)

      if (params?.page === 1) {
        return {
          data: {
            users: Array.from({ length: 200 }, (_, index) => ({
              email: `user-${index}@example.com`,
              id: `user-${index}`,
            })),
          },
          error: null,
        }
      }

      return {
        data: {
          users: [{ email: "member@example.com", id: "approved-user" }],
        },
        error: null,
      }
    }, "member@example.com")

    assert.deepEqual(result, { email: "member@example.com", id: "approved-user" })
    assert.deepEqual(listUsersCalls, [1, 2])
  })
})
