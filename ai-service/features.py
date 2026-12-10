"""
Turns a raw SMS into the "tokens" the model learns from.
train.py and app.py both import this file, so training and
prediction always treat a message in exactly the same way.
"""
import re

URL = re.compile(r"(?:https?://|www\.)\S+|\b[\w-]+\.(?:com|in|net|org|ly|co|info|xyz|top|online)(?:/\S*)?\b", re.I)
MONEY = re.compile(r"(?:£|\$|₹|\brs\.?\s?|\binr\s?)\d[\d,.]*|\b\d[\d,.]*\s?(?:rupees|lakhs?|crores?)\b", re.I)
PHONE = re.compile(r"\+?\d[\d\s-]{8,}\d")
NUMBER = re.compile(r"\d+")
WORD = re.compile(r"[a-z][a-z']+")

# Very common words: the model may use them, but they are useless as an explanation.
COMMON = set("""a an the to of in on at for and or is are was be been by as it its this that with from you your
we our us me my i he she they them his her have has had will would can could do does did not no if so but
now just get go all any new here there per out up only""".split())


# Sites people share every day. Matched on the END of the address, so a fake such as
# "google.com.win-prize.xyz" does not pass.
TRUSTED = ("google.com", "forms.gle", "github.com", "youtube.com", "zoom.us", "bmsce.ac.in", "gov.in", "nic.in")


def is_trusted(url):
    host = re.sub(r"^https?://", "", url.lower()).split("/")[0].split(":")[0]
    return any(host == t or host.endswith("." + t) for t in TRUSTED)


def clean(text):
    """'Pay Rs 49 at http://x.in' -> 'pay xxmoney at xxurl'"""
    text = text.lower()
    text = URL.sub(lambda m: " xxsafeurl " if is_trusted(m.group()) else " xxurl ", text)
    text = MONEY.sub(" xxmoney ", text)
    text = PHONE.sub(" xxphone ", text)
    return NUMBER.sub(" xxnum ", text)


def tokens(text):
    """Single words plus pairs of neighbouring words ("click here")."""
    words = WORD.findall(clean(text))
    return words + [f"{a} {b}" for a, b in zip(words, words[1:])]
