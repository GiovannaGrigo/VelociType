namespace VelociType.Api.Interfaces.Services;

public interface IWordService
{
    IReadOnlyList<string> GetRandomWords(int count);
}