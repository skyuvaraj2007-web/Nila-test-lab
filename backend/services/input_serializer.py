"""
Input Serializer Module.
Serializes generated data structures (arrays, matrices, graphs, strings, tuples)
into exact standard input (STDIN) formatted strings respecting line breaks and delimiters.
"""

from typing import List, Any, Union

class InputSerializer:
    """
    Standard Input Serialization Engine.
    Guarantees deterministic formatting, newline preservation, and whitespace compliance.
    """

    def serialize_scalar(self, val: Union[int, float, str]) -> str:
        """Serializes a single scalar value."""
        return str(val)

    def serialize_scalar_tuple(self, values: List[Union[int, float, str]], delimiter: str = ' ') -> str:
        """Serializes multiple scalar values on one line."""
        return delimiter.join(str(v) for v in values)

    def serialize_array_1d(self, elements: List[Any], prefix_length: bool = False, delimiter: str = ' ') -> str:
        """Serializes 1D array, optionally with a length prefix on line 1."""
        arr_str = delimiter.join(str(e) for e in elements)
        if prefix_length:
            return f"{len(elements)}\n{arr_str}"
        return arr_str

    def serialize_matrix(self, matrix: List[List[Any]], prefix_dimensions: bool = True, delimiter: str = ' ') -> str:
        """Serializes a 2D matrix, optionally prefixed with R and C dimensions."""
        if not matrix:
            return "0 0" if prefix_dimensions else ""
        rows = len(matrix)
        cols = len(matrix[0]) if rows > 0 else 0
        matrix_lines = [delimiter.join(str(val) for val in row) for row in matrix]
        content = "\n".join(matrix_lines)
        if prefix_dimensions:
            return f"{rows} {cols}\n{content}"
        return content

    def serialize_graph_edges(self, vertices: int, edges: List[List[int]], delimiter: str = ' ') -> str:
        """Serializes graph edge list preceded by V and E."""
        header = f"{vertices} {len(edges)}"
        edge_lines = [delimiter.join(str(x) for x in edge) for edge in edges]
        return f"{header}\n" + "\n".join(edge_lines)

    def serialize_multi_line_strings(self, strings: List[str]) -> str:
        """Serializes multiple strings, one per line."""
        return "\n".join(strings)

input_serializer = InputSerializer()
