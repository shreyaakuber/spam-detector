"""Run with:  python -m unittest -v"""
import unittest

from app import app


class PredictTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def ask(self, message):
        return self.client.post("/predict", json={"message": message})

    def test_spam(self):
        r = self.ask("WINNER!! You have won a free prize, claim now").get_json()
        self.assertEqual(r["label"], "spam")
        self.assertTrue(r["keywords"])

    def test_ham(self):
        r = self.ask("hey, are we meeting for lunch tomorrow?").get_json()
        self.assertEqual(r["label"], "ham")
        self.assertEqual(r["keywords"], [])

    def test_indian_kyc_scam(self):
        r = self.ask("Dear customer, your SBI account will be blocked today. Update your KYC immediately at http://sbi-kyc.in").get_json()
        self.assertEqual(r["label"], "spam")

    def test_genuine_otp_is_ham(self):
        r = self.ask("Your OTP is 482910. Do not share it with anyone.").get_json()
        self.assertEqual(r["label"], "ham")

    def test_confidence_range(self):
        for m in ["hi", "FREE FREE FREE", "नमस्ते", "12345"]:
            self.assertTrue(0.5 <= self.ask(m).get_json()["confidence"] <= 1)

    def test_bad_input(self):
        for body in [None, {}, {"message": ""}, {"message": "   "}, {"message": 5}, [1], {"message": "a" * 1001}]:
            self.assertEqual(self.client.post("/predict", json=body).status_code, 400)
        self.assertEqual(self.client.post("/predict", data="not json").status_code, 400)


if __name__ == "__main__":
    unittest.main()
