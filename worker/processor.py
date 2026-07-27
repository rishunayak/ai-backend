import sys
import json
import time


def log(msg):
    print(msg, file=sys.stderr, flush=True)


def uppercase(text):
    log("Converting to uppercase")
    return text.upper()


def lowercase(text):
    log("Converting to lowercase")
    return text.lower()


def reverse_string(text):
    log("Reversing string")
    return text[::-1]


def word_count(text):
    log("Counting words")
    count = len(text.split())
    return json.dumps({"word_count": count})


OPERATIONS = {
    "uppercase": uppercase,
    "lowercase": lowercase,
    "reverse_string": reverse_string,
    "word_count": word_count,
}


def main():
    try:
        raw = sys.stdin.read()
        data = json.loads(raw)

        operation = data.get("operationType")
        input_text = data.get("inputText", "")
        task_id = data.get("taskId", "unknown")

        log(f"Processing task {task_id}")
        log(f"Operation: {operation}")
        log(f"Input length: {len(input_text)} chars")

        if operation not in OPERATIONS:
            log(f"Unknown operation: {operation}")
            sys.exit(1)

        result = OPERATIONS[operation](input_text)
        log("Done")

        print(result, flush=True)

    except Exception as e:
        log(f"Error: {str(e)}")
        sys.exit(1)


if __name__ == "__main__":
    main()
