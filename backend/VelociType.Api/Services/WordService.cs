using System.Text.Json;
using VelociType.Api.Interfaces.Services;

namespace VelociType.Api.Services;

public sealed class WordService : IWordService
{
    private readonly string[] _words;

    public WordService(IWebHostEnvironment environment)
    {
        var filePath = Path.Combine(
            environment.ContentRootPath,
            "Data",
            "words-en.json"
        );

        var json = File.ReadAllText(filePath);

        _words = (JsonSerializer.Deserialize<string[]>(json) ?? [])
            .Where(word =>
                !string.IsNullOrWhiteSpace(word) &&
                word.All(character => character is >= 'a' and <= 'z'))
            .Distinct(StringComparer.Ordinal)
            .ToArray();

        if (_words.Length < 2)
        {
            throw new InvalidOperationException(
                "The English word dictionary must contain at least two valid words."
            );
        }
    }

    public IReadOnlyList<string> GetRandomWords(int count)
    {
        var result = new List<string>(count);

        string? previousWord = null;

        while (result.Count < count)
        {
            var index = Random.Shared.Next(_words.Length);
            var word = _words[index];

            if (word == previousWord)
            {
                continue;
            }

            result.Add(word);
            previousWord = word;
        }

        return result;
    }
}