import json
import unittest

from scripts.audit_yarn import SEVERITY_BITS, SVGO_EXCEPTIONS, SVGO_PATH, inspect_report


def report(identifier="GHSA-2p49-hgcm-8545", path=SVGO_PATH, version="1.3.2",
           severity="high", module="svgo"):
    counts = dict.fromkeys(SEVERITY_BITS, 0)
    counts[severity] = 1
    advisory = {
        "github_advisory_id": identifier, "module_name": module, "severity": severity,
        "findings": [{"paths": [path], "version": version}],
    }
    events = [
        {"type": "auditAdvisory", "data": {"advisory": advisory, "resolution": {"path": path}}},
        {"type": "auditSummary", "data": {"vulnerabilities": counts}},
    ]
    return "\n".join(map(json.dumps, events)), SEVERITY_BITS[severity]


class AuditPolicyTests(unittest.TestCase):
    def test_only_documented_advisories_are_accepted(self):
        for identifier, severity in SVGO_EXCEPTIONS.items():
            with self.subTest(identifier=identifier):
                accepted, remaining = inspect_report(*report(identifier=identifier, severity=severity))
                self.assertEqual(len(accepted), 1)
                self.assertEqual(remaining, [])

    def test_new_scope_package_version_and_severity_fail_closed(self):
        for change in (
            {"identifier": "GHSA-new"}, {"module": "other"}, {"version": "1.3.1"},
            {"path": "another>svgo"}, {"severity": "critical"}, {"severity": "low"},
        ):
            with self.subTest(change=change):
                accepted, remaining = inspect_report(*report(**change))
                self.assertEqual(accepted, [])
                self.assertEqual(len(remaining), 1)

    def test_runtime_accepts_no_exception(self):
        accepted, remaining = inspect_report(*report(), runtime_only=True)
        self.assertEqual(accepted, [])
        self.assertEqual(len(remaining), 1)

    def test_missing_report_fails(self):
        with self.assertRaisesRegex(ValueError, "summary is missing"):
            inspect_report('{"type":"error","data":"registry unavailable"}', 1)

    def test_truncated_report_fails(self):
        output, exit_status = report()
        with self.assertRaisesRegex(ValueError, "details do not match"):
            inspect_report(output.splitlines()[-1], exit_status)

    def test_mismatched_process_status_fails(self):
        output, _ = report()
        with self.assertRaisesRegex(ValueError, "exit status"):
            inspect_report(output, 0)
