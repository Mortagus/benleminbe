#header-band(
  [{{ cv._plain_name }}],
  [{{ cv.headline }}],
  (
    (
{% for connection in cv._connections %}
      [{{ connection }}],
{% endfor %}
    ),
  ),
)
