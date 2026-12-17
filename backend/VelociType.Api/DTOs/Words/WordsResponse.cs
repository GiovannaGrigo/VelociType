namespace VelociType.Api.DTOs.Words;

public sealed record WordsResponse(
    IReadOnlyList<string> Words
);