"""Anonymise a Home Assistant state list for the test stage.

Entity ids are replaced by `<domain>.<kind>_<n>` (kind = device class or the
domain), names by neutral labels, and every free-text attribute is dropped
unless it is a number, a boolean or a short enumeration word. Nothing that
identifies a person, a place or a device survives.
"""
import re

KEEP_ATTRS = {
    "unit_of_measurement", "device_class", "state_class", "icon", "min", "max",
    "step", "current_temperature", "temperature", "current_position", "brightness",
    "hvac_modes", "hvac_action", "supported_features", "percentage", "volume_level",
    "elevation", "azimuth", "humidity", "pressure", "wind_speed", "cloud_coverage",
}
WORDY = {"on", "off", "unavailable", "unknown", "home", "not_home", "heat", "cool",
         "auto", "idle", "open", "closed", "playing", "paused", "above_horizon",
         "below_horizon", "sunny", "cloudy", "rainy", "clear-night", "partlycloudy"}
SKIP_DOMAINS = {"person", "device_tracker", "camera", "image", "tts", "stt",
                "conversation", "notify", "todo", "calendar", "update"}


def _is_number(v):
    try:
        float(v)
        return True
    except (TypeError, ValueError):
        return False


def _slug(s):
    return re.sub(r"[^a-z0-9]+", "_", str(s).lower()).strip("_") or "x"


MAX_PER_KIND = 40


def anonymize(states):
    """-> (anonymised list, mapping real id -> pseudonym). The mapping is not stored."""
    counters, mapping, out = {}, {}, []
    for st in sorted(states, key=lambda s: s["entity_id"]):
        eid = st["entity_id"]
        domain = eid.split(".", 1)[0]
        if domain in SKIP_DOMAINS:
            continue
        attrs = st.get("attributes") or {}
        kind = _slug(attrs.get("device_class") or domain)
        key = (domain, kind)
        counters[key] = counters.get(key, 0) + 1
        if counters[key] > MAX_PER_KIND:
            continue
        new = "%s.%s_%d" % (domain, kind, counters[key])
        mapping[eid] = new
        state = str(st.get("state"))
        if not (_is_number(state) or state in WORDY):
            state = "unknown"
        keep = {k: v for k, v in attrs.items() if k in KEEP_ATTRS
                and isinstance(v, (int, float, bool, str, list))
                and (not isinstance(v, str) or len(v) < 24)
                and (not isinstance(v, list) or all(isinstance(i, str) and i in WORDY | {"heat", "off", "auto"} for i in v))}
        keep["friendly_name"] = "%s %d" % (kind.replace("_", " ").title(), counters[key])
        out.append({"entity_id": new, "state": state, "attributes": keep})
    return out, mapping
